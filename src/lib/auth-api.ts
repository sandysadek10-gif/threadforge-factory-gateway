// Client for the THREADFORGE Python auth backend.
const DEFAULT_API_BASE = "http://127.0.0.1:8002/api";
const BASE = (
  (import.meta.env["VITE_AUTH_API_URL"] as string | undefined) || DEFAULT_API_BASE
).replace(/\/$/, "");

export const backendConfigured = Boolean(BASE);

export class AuthBackendError extends Error {}

export async function callAuth<T = Record<string, unknown>>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
  } catch {
    throw new AuthBackendError(
      `Could not reach the authentication service at ${BASE}. Make sure auth_server.py is running on port 8002.`
    );
  }
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const msg =
      data && typeof data === "object" && "detail" in data && typeof (data as { detail?: unknown }).detail === "string"
        ? (data as { detail: string }).detail
        : data && typeof data === "object" && "message" in data && typeof (data as { message?: unknown }).message === "string"
          ? (data as { message: string }).message
          : `Request failed (${res.status}).`;
    throw new AuthBackendError(msg);
  }
  return (data ?? {}) as T;
}

export function googleOAuthUrl(): string {
  return `${BASE}/auth/google/login`;
}