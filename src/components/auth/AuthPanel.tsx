import { useState, type FormEvent } from "react";
import { ArrowLeft, Building2, Loader2, Check, UserPlus, Circle } from "lucide-react";
import { signInSchema, signUpSchema, recoverySchema, toFieldErrors, passwordRules, type FieldErrors } from "@/lib/auth-schemas";
import { callAuth, googleOAuthUrl, backendConfigured, AuthBackendError } from "@/lib/auth-api";
import { TextField, PasswordField, RoleSelect, StatusBanner, GoogleIcon, primaryBtn, secondaryBtn, type Status } from "./fields";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup" | "recovery";

type AuthResponse = {
  next_route?: string;
  redirect?: string;
  message?: string;
};

function navigateAfterAuth(res?: AuthResponse) {
  const target = res?.next_route || res?.redirect || "/dashboard";
  window.setTimeout(() => {
    window.location.assign(target);
  }, 400);
}

function useSubmit() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  async function run(fn: () => Promise<string>) {
    setLoading(true);
    setStatus(null);
    try {
      setStatus({ kind: "success", text: await fn() });
    } catch (e) {
      setStatus({ kind: "error", text: e instanceof AuthBackendError ? e.message : "Unexpected error. Please try again." });
    } finally {
      setLoading(false);
    }
  }
  return { loading, status, setStatus, run };
}

function Divider() {
  return (
    <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
      <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
    </div>
  );
}

function GoogleButton({ disabled }: { disabled: boolean }) {
  return (
    <div className="space-y-1.5">
      <button
        type="button"
        disabled={disabled}
        className={secondaryBtn}
        onClick={() => window.location.assign(googleOAuthUrl())}
      >
        <GoogleIcon /> Continue with Google
      </button>
      <p className="text-center text-[11px] text-muted-foreground">OAuth is verified by the THREADFORGE backend.</p>
    </div>
  );
}

function SignIn({ go }: { go: (m: Mode) => void }) {
  const [f, setF] = useState({ email: "", password: "", role: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const { loading, status, setStatus, run } = useSubmit();
  const set = (k: keyof typeof f) => (v: string) => { setF((p) => ({ ...p, [k]: v })); setErrors((e) => ({ ...e, [k]: "" })); };

  function submit(e: FormEvent) {
    e.preventDefault();
    const r = signInSchema.safeParse(f);
    if (!r.success) { setErrors(toFieldErrors(r.error)); setStatus({ kind: "error", text: "Please fix the highlighted fields." }); return; }
    setErrors({});
    void run(async () => {
      const res = await callAuth<AuthResponse>("/auth/login", r.data);
      navigateAfterAuth(res);
      return "Signed in. Redirecting to your workspace…";
    });
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <StatusBanner status={status} />
      <TextField label="Email address" type="email" autoComplete="email" placeholder="you@company.com" value={f.email} onChange={(e) => set("email")(e.target.value)} error={errors["email"]} disabled={loading} />
      <PasswordField label="Password" autoComplete="current-password" placeholder="Enter your password" value={f.password} onChange={(e) => set("password")(e.target.value)} error={errors["password"]} disabled={loading}
        aside={<button type="button" onClick={() => go("recovery")} className="text-xs font-medium text-gold/90 hover:text-gold focus-visible:outline-hidden focus-visible:underline">Forgot password?</button>} />
      <RoleSelect value={f.role} onChange={set("role")} error={errors["role"]} disabled={loading} />
      <button type="submit" disabled={loading} className={primaryBtn}>
        {loading ? <><Loader2 className="size-4 animate-spin" /> Authenticating…</> : "Sign in"}
      </button>
      <Divider />
      <GoogleButton disabled={loading} />
    </form>
  );
}

function SignUp() {
  const [f, setF] = useState({ fullName: "", email: "", role: "", password: "", confirmPassword: "", intent: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const { loading, status, setStatus, run } = useSubmit();
  const set = (k: keyof typeof f) => (v: string) => { setF((p) => ({ ...p, [k]: v })); setErrors((e) => ({ ...e, [k]: "" })); };

  function submit(e: FormEvent) {
    e.preventDefault();
    const r = signUpSchema.safeParse(f);
    if (!r.success) { setErrors(toFieldErrors(r.error)); setStatus({ kind: "error", text: "Please fix the highlighted fields." }); return; }
    setErrors({});
    const { confirmPassword: _c, fullName, intent, ...rest } = r.data;
    const payload = {
      ...rest,
      full_name: fullName,
      factory_mode: intent,
    };
    void run(async () => {
      const res = await callAuth<AuthResponse>("/auth/register", payload);
      navigateAfterAuth(res);
      return "Account created. Redirecting to your workspace…";
    });
  }

  const intents = [
    { v: "create", icon: Building2, title: "Create a new factory", desc: "Set up a new workspace" },
    { v: "join", icon: UserPlus, title: "Join existing factory", desc: "Requires an invitation" },
  ] as const;

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <StatusBanner status={status} />
      <TextField label="Full name" autoComplete="name" placeholder="First and last name" value={f.fullName} onChange={(e) => set("fullName")(e.target.value)} error={errors["fullName"]} disabled={loading} />
      <TextField label="Email address" type="email" autoComplete="email" placeholder="you@company.com" value={f.email} onChange={(e) => set("email")(e.target.value)} error={errors["email"]} disabled={loading} />
      <RoleSelect value={f.role} onChange={set("role")} error={errors["role"]} disabled={loading} />
      <PasswordField label="Password" autoComplete="new-password" placeholder="Create a password" value={f.password} onChange={(e) => set("password")(e.target.value)} error={errors["password"]} disabled={loading}
        hint={
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5" aria-label="Password requirements">
            {passwordRules.map((r) => { const ok = r.test(f.password); return (
              <li key={r.id} className={cn("flex items-center gap-1.5 text-[11px]", ok ? "text-cyan" : "text-muted-foreground")}>
                {ok ? <Check className="size-3" /> : <Circle className="size-2.5" />} {r.label}
              </li>); })}
          </ul>
        } />
      <PasswordField label="Confirm password" autoComplete="new-password" placeholder="Re-enter password" value={f.confirmPassword} onChange={(e) => set("confirmPassword")(e.target.value)} error={errors["confirmPassword"]} disabled={loading} />
      <fieldset className="space-y-1.5">
        <legend className="mb-1.5 text-xs font-medium tracking-wide text-foreground/85">Factory onboarding</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {intents.map(({ v, icon: Icon, title, desc }) => (
            <label key={v} className={cn("flex cursor-pointer items-start gap-3 rounded-md border bg-field p-3 transition-colors focus-within:ring-3 focus-within:ring-gold/20",
              f.intent === v ? "border-gold/60 bg-gold/8" : "border-input hover:border-foreground/25")}>
              <input type="radio" name="intent" value={v} checked={f.intent === v} onChange={() => set("intent")(v)} disabled={loading} className="sr-only" />
              <Icon className={cn("mt-0.5 size-4 shrink-0", f.intent === v ? "text-gold" : "text-muted-foreground")} aria-hidden />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-foreground">{title}</span>
                <span className="block text-[11px] text-muted-foreground">{desc}</span>
              </span>
            </label>
          ))}
        </div>
        {errors["intent"] && <p role="alert" className="text-xs text-destructive">{errors["intent"]}</p>}
      </fieldset>
      <button type="submit" disabled={loading} className={primaryBtn}>
        {loading ? <><Loader2 className="size-4 animate-spin" /> Creating account…</> : "Create account"}
      </button>
      <Divider />
      <GoogleButton disabled={loading} />
    </form>
  );
}

function Recovery({ go }: { go: (m: Mode) => void }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const { loading, status, run } = useSubmit();
  function submit(e: FormEvent) {
    e.preventDefault();
    const r = recoverySchema.safeParse({ email });
    if (!r.success) { setError(toFieldErrors(r.error)["email"] ?? "Invalid email"); return; }
    setError("");
    void run(async () => { await callAuth("/auth/password-recovery", r.data); return "If an account exists for this email, a recovery link has been sent."; });
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <p className="text-sm text-muted-foreground">Enter your account email and we'll send instructions to reset your password.</p>
      <StatusBanner status={status} />
      <TextField label="Email address" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} error={error} disabled={loading} />
      <button type="submit" disabled={loading} className={primaryBtn}>
        {loading ? <><Loader2 className="size-4 animate-spin" /> Sending request…</> : "Send recovery link"}
      </button>
      <button type="button" onClick={() => go("signin")} className="mx-auto flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-hidden focus-visible:text-gold">
        <ArrowLeft className="size-3.5" /> Return to sign in
      </button>
    </form>
  );
}

export function AuthPanel({ initialMode = "signin" }: { initialMode?: "signin" | "signup" }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const heading = { signin: "Welcome back", signup: "Create your account", recovery: "Recover access" }[mode];
  const sub = { signin: "Sign in to your factory intelligence workspace.", signup: "Set up secure access to THREADFORGE.", recovery: "Password recovery" }[mode];
  return (
    <div className="w-full max-w-[440px] rounded-xl border border-border bg-card/80 p-7 shadow-card backdrop-blur-xl sm:p-8">
      <div className="mb-6">
        <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">{heading}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{sub}</p>
      </div>
      {mode !== "recovery" && (
        <div role="tablist" aria-label="Authentication mode" className="mb-6 grid grid-cols-2 rounded-md border border-border bg-field p-1">
          {(["signin", "signup"] as const).map((m) => (
            <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => setMode(m)}
              className={cn("h-9 rounded-[5px] text-xs font-semibold tracking-wide transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold/30",
                mode === m ? "bg-secondary text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}>
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>
      )}
      {mode === "signin" && <SignIn go={setMode} />}
      {mode === "signup" && <SignUp />}
      {mode === "recovery" && <Recovery go={setMode} />}
      <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-[11px] text-muted-foreground">
        <span className={cn("size-1.5 shrink-0 rounded-full", backendConfigured ? "bg-cyan" : "bg-gold")} aria-hidden />
        {backendConfigured ? "Connected to the THREADFORGE Python authentication service." : "Auth service not configured."}
      </div>
    </div>
  );
}