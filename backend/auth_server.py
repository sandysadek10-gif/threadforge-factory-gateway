import hashlib
import hmac
import json
import os
import secrets
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr

env_file = Path(__file__).resolve().parent / ".env"
if env_file.exists():
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

app = FastAPI(title="ThreadForge Auth & AI Gateway")

ALLOWED_ORIGINS = [
    "http://localhost:8082",
    "http://127.0.0.1:8082",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://localhost:8081",
    "http://127.0.0.1:8081",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SESSION_COOKIE = "threadforge_session"
USERS_BY_EMAIL: Dict[str, Dict[str, Any]] = {}
SESSIONS: Dict[str, str] = {}

SYSTEM_PROMPT = """
You are the smart AI co-pilot inside THREADFORGE, speaking naturally like Gemini or ChatGPT.
- Answer ANY question freely, warmly, and naturally — including casual chat, movies, football, coding, or hard reasoning — in the same language as the user (Arabic / Franco / English).
- Always stay fully aware of the THREADFORGE system: its live context, KPIs, orders, machines, shifts, fabric stock, alerts, and computed risks.
- When risks or anomalies exist in the live snapshot, mention them clearly and proactively without sounding robotic or repeating canned templates.
- Never invent fake order IDs or numbers that are not in the snapshot.
""".strip()


class RegisterRequest(BaseModel):
    full_name: str = ""
    fullName: Optional[str] = None
    email: EmailStr
    password: str
    role: str = "Factory Owner"
    factory_mode: str = "create"
    intent: Optional[str] = None
    factory_name: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: Optional[str] = None


class FactoryInput(BaseModel):
    total_orders: int
    available_machines: int
    daily_hours: float
    fabric_meters: float
    urgent_orders: int = 0


class ChatMessageItem(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    context: Optional[Dict[str, Any]] = None
    history: Optional[List[ChatMessageItem]] = None


def _hash_password(password: str, salt: Optional[str] = None) -> str:
    salt_hex = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt_hex.encode("utf-8"),
        120_000,
    ).hex()
    return f"{salt_hex}${digest}"


def _verify_password(password: str, stored: str) -> bool:
    try:
        salt_hex, expected = stored.split("$", 1)
    except ValueError:
        return False
    actual = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt_hex.encode("utf-8"),
        120_000,
    ).hex()
    return hmac.compare_digest(actual, expected)


def _set_session_cookie(response: Response, email: str) -> None:
    token = secrets.token_urlsafe(32)
    SESSIONS[token] = email.lower()
    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        httponly=True,
        samesite="lax",
        path="/",
    )


def _public_user(user: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "email": user["email"],
        "full_name": user["full_name"],
        "role": user["role"],
        "factory_mode": user["factory_mode"],
        "factory_name": user["factory_name"],
    }


def _compute_risk_signals(ctx: Dict[str, Any]) -> Dict[str, Any]:
    total_orders = float(ctx.get("totalOrders", ctx.get("total_orders", 13)) or 0)
    urgent_orders = float(ctx.get("urgentOrders", ctx.get("urgent_orders", 0)) or 0)
    machines = float(ctx.get("availableMachines", ctx.get("available_machines", 0)) or 0)
    daily_hours = float(ctx.get("dailyHours", ctx.get("daily_hours", 0)) or 0)
    fabric_meters = ctx.get("fabricMeters", ctx.get("fabric_meters"))
    on_time = float(ctx.get("onTime", ctx.get("on_time_delivery", 75)) or 0)
    alerts = int(ctx.get("alerts", ctx.get("alerts_count", 5)) or 0)

    risks: List[str] = []
    if fabric_meters is not None:
        fabric_val = float(fabric_meters)
        fabric_needed = total_orders * 150
        if fabric_val < fabric_needed:
            risks.append(f"عجز قماش بحوالي {int(fabric_needed - fabric_val)} متر")
    if machines > 0 and daily_hours > 0:
        capacity = machines * daily_hours * 18
        if capacity < total_orders * 120:
            risks.append("الطاقة اليومية للماكينات أقل من ضغط الطلبات")
    if total_orders > 0 and (urgent_orders / total_orders) > 0.3:
        risks.append("نسبة الطلبات العاجلة مرتفعة وتحتاج وردية إضافية")
    if on_time < 80:
        risks.append(f"نسبة الالتزام بالتسليم منخفضة ({on_time}%)")
    if alerts >= 5:
        risks.append(f"تراكم تنبيهات نشطة ({alerts})")

    level = "high" if len(risks) >= 2 else ("medium" if risks else "low")
    return {"level": level, "risks": risks, "alerts": alerts, "on_time": on_time}


def _call_gemini(
    message: str,
    context: Dict[str, Any],
    risks: Dict[str, Any],
    history: Optional[List[ChatMessageItem]] = None,
) -> Dict[str, Any]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return {"text": None, "error": "missing_key"}

    primary_model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
    candidate_models = [primary_model]
    for fallback in ("gemini-3.5-flash-lite", "gemini-2.5-flash-lite"):
        if fallback not in candidate_models:
            candidate_models.append(fallback)

    contents: List[Dict[str, Any]] = []
    if history:
        for item in history[-10:]:
            if item.content.strip():
                role = "model" if item.role == "assistant" else "user"
                contents.append({"role": role, "parts": [{"text": item.content.strip()}]})

    contents.append({"role": "user", "parts": [{"text": message}]})

    snapshot = json.dumps({"context": context, "risk_analysis": risks}, ensure_ascii=False)
    payload = {
        "systemInstruction": {
            "parts": [
                {"text": f"{SYSTEM_PROMPT}\n\nLive THREADFORGE snapshot:\n{snapshot}"}
            ]
        },
        "contents": contents,
        "generationConfig": {"temperature": 0.7},
    }

    last_error = "unknown_error"
    for model in candidate_models:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                candidates = data.get("candidates") or []
                if candidates:
                    parts = (candidates[0].get("content") or {}).get("parts") or []
                    text = "".join((p.get("text") or "") for p in parts).strip()
                    if text:
                        return {"text": text, "error": None, "model": model}
                last_error = "empty_candidates"
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", errors="ignore")
            last_error = f"http_{e.code}: {body[:300]}"
            if e.code == 404:
                continue
            return {"text": None, "error": last_error, "model": model}
        except Exception as e:
            return {"text": None, "error": f"network_error: {e}", "model": model}

    return {"text": None, "error": last_error, "model": primary_model}


def _call_openai_chat(
    message: str,
    context: Dict[str, Any],
    risks: Dict[str, Any],
    history: Optional[List[ChatMessageItem]] = None,
) -> Optional[str]:
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key:
        return None

    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip()
    messages: List[Dict[str, str]] = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "system",
            "content": (
                "Live THREADFORGE workspace snapshot: "
                + json.dumps({"context": context, "risk_analysis": risks}, ensure_ascii=False)
            ),
        },
    ]

    if history:
        for item in history[-8:]:
            if item.role in ("user", "assistant") and item.content.strip():
                messages.append({"role": item.role, "content": item.content.strip()})

    messages.append({"role": "user", "content": message})

    payload = {
        "model": model,
        "temperature": 0.6,
        "messages": messages,
    }

    req = urllib.request.Request(
        "https://api.openai.com/v1/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            choices = data.get("choices") or []
            if choices:
                return (choices[0].get("message") or {}).get("content", "").strip()
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError):
        return None

    return None


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "gemini_configured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "gemini_model": os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip(),
        "openai_configured": bool(os.getenv("OPENAI_API_KEY", "").strip()),
    }


@app.post("/api/auth/register")
async def register(payload: RegisterRequest, response: Response):
    email = payload.email.lower().strip()
    if email in USERS_BY_EMAIL:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    if len(payload.password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters.")

    resolved_name = (payload.full_name or payload.fullName or "").strip() or email.split("@")[0]
    resolved_mode = (payload.factory_mode or payload.intent or "create").strip()

    user = {
        "email": email,
        "full_name": resolved_name,
        "password_hash": _hash_password(payload.password),
        "role": payload.role,
        "factory_mode": resolved_mode,
        "factory_name": (payload.factory_name or "ThreadForge Plant").strip(),
    }
    USERS_BY_EMAIL[email] = user
    _set_session_cookie(response, email)
    return {
        "user": _public_user(user),
        "authenticated": True,
        "next_route": "/dashboard",
    }


@app.post("/api/auth/login")
async def login(payload: LoginRequest, response: Response):
    email = payload.email.lower().strip()
    user = USERS_BY_EMAIL.get(email)
    if not user or not _verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    _set_session_cookie(response, email)
    return {
        "user": _public_user(user),
        "authenticated": True,
        "next_route": "/dashboard",
    }


@app.post("/api/auth/password-recovery")
async def password_recovery(payload: Dict[str, Any]):
    return {
        "ok": True,
        "message": "If an account exists for this email, a recovery link has been sent.",
    }


@app.post("/api/auth/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get(SESSION_COOKIE)
    if token:
        SESSIONS.pop(token, None)
    response.delete_cookie(SESSION_COOKIE, path="/")
    return {"ok": True}


@app.get("/api/auth/me")
async def me(request: Request):
    token = request.cookies.get(SESSION_COOKIE)
    email = SESSIONS.get(token or "")
    user = USERS_BY_EMAIL.get(email or "")
    if not user:
        return {"authenticated": False, "user": None}
    return {"authenticated": True, "user": _public_user(user)}


@app.get("/api/auth/google/login")
async def google_login():
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    if not client_id:
        raise HTTPException(
            status_code=501,
            detail="Google OAuth is not configured on auth_server.py yet. Use email registration or sign in.",
        )
    return {"detail": "Google OAuth client configured."}


@app.post("/ai/optimize-factory")
async def optimize_factory(data: FactoryInput):
    max_daily_units = int(data.available_machines * data.daily_hours * 18)
    recommended_shifts = 2 if data.urgent_orders > (data.total_orders * 0.3) else 1
    estimated_on_time = min(
        98, max(65, int((max_daily_units / max(1, data.total_orders * 200)) * 100))
    )
    fabric_needed = data.total_orders * 150
    fabric_alert = data.fabric_meters < fabric_needed

    recommendations = []
    if fabric_alert:
        recommendations.append(
            f"Fabric stock is short by {int(fabric_needed - data.fabric_meters)} meters; schedule an urgent restock."
        )
    else:
        recommendations.append("Fabric stock is sufficient for current orders.")

    if recommended_shifts == 2:
        recommendations.append("Run 2 shifts to protect on-time delivery for urgent orders.")
    else:
        recommendations.append("1 shift is sufficient; focus capacity on finishing lines.")

    return {
        "metrics": {
            "total_orders": data.total_orders,
            "active_orders": max(1, data.total_orders - int(data.total_orders * 0.3)),
            "units_in_production": data.total_orders * 210,
            "on_time_delivery": estimated_on_time,
            "alerts_count": (1 if fabric_alert else 0) + (1 if data.urgent_orders > 3 else 0),
        },
        "max_daily_capacity": max_daily_units,
        "recommended_shifts": recommended_shifts,
        "recommendations": recommendations,
    }


@app.post("/ai/assistant")
async def ai_assistant(req: ChatRequest):
    ctx = req.context or {}
    risks = _compute_risk_signals(ctx)

    gemini_res = _call_gemini(req.message, ctx, risks, req.history)
    if gemini_res.get("text"):
        return {
            "reply": gemini_res["text"],
            "engine": "gemini",
            "model": gemini_res.get("model"),
            "risks": risks,
        }

    openai_reply = _call_openai_chat(req.message, ctx, risks, req.history)
    if openai_reply:
        return {"reply": openai_reply, "engine": "openai", "risks": risks}

    return {
        "reply": (
            f"تعذر الوصول لـ Gemini حالياً ({gemini_res.get('error')}). "
            "تأكدي من صلاحية المفتاح أو الكوتا في Google AI Studio ثم أعيدي تشغيل السيرفر."
        ),
        "engine": "scoped-fallback",
        "gemini_error": gemini_res.get("error"),
        "risks": risks,
    }