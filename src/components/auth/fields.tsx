import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, Eye, EyeOff, Info } from "lucide-react";
import { ROLES } from "@/lib/auth-schemas";
import { cn } from "@/lib/utils";

const inputBase =
  "h-11 w-full rounded-md border border-input bg-field px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors focus-visible:outline-hidden focus-visible:border-gold/70 focus-visible:ring-3 focus-visible:ring-gold/15 disabled:opacity-60";

export function Field({ label, error, hint, children, id, aside }: { label: string; error?: string | undefined; hint?: ReactNode; children: ReactNode; id: string; aside?: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-xs font-medium tracking-wide text-foreground/85">{label}</label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-err`} role="alert" className="flex items-center gap-1.5 text-xs text-destructive">
          <AlertTriangle className="size-3.5 shrink-0" aria-hidden /> {error}
        </p>
      ) : hint}
    </div>
  );
}

type TextProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & { label: string; error?: string | undefined; aside?: ReactNode; hint?: ReactNode };

export function TextField({ label, error, aside, hint, className, ...rest }: TextProps) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} aside={aside} hint={hint}>
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={cn(inputBase, error && "border-destructive/70", className)} {...rest} />
    </Field>
  );
}

export function PasswordField({ label, error, aside, hint, ...rest }: TextProps) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <Field id={id} label={label} error={error} aside={aside} hint={hint}>
      <div className="relative">
        <input id={id} type={show ? "text" : "password"} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={cn(inputBase, "pr-11", error && "border-destructive/70")} {...rest} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:text-gold">
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </Field>
  );
}

export function RoleSelect({ value, onChange, error, disabled }: { value: string; onChange: (v: string) => void; error?: string | undefined; disabled?: boolean }) {
  const id = useId();
  return (
    <Field id={id} label="Workspace role & context" error={error}>
      <div className="relative">
        <select id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error}
          className={cn(inputBase, "appearance-none pr-10", !value && "text-muted-foreground/70", error && "border-destructive/70")}>
          <option value="" disabled>Select your role</option>
          {ROLES.map((r) => <option key={r} value={r} className="bg-popover text-foreground">{r}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      </div>
    </Field>
  );
}

export type Status = { kind: "error" | "success" | "info"; text: string } | null;

export function StatusBanner({ status }: { status: Status }) {
  if (!status) return null;
  const Icon = status.kind === "error" ? AlertTriangle : status.kind === "success" ? CheckCircle2 : Info;
  return (
    <div role={status.kind === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-2.5 rounded-md border px-3.5 py-3 text-xs leading-relaxed",
        status.kind === "error" && "border-destructive/40 bg-destructive/10 text-destructive",
        status.kind === "success" && "border-cyan/40 bg-cyan/10 text-cyan",
        status.kind === "info" && "border-gold/30 bg-gold/8 text-gold")}>
      <Icon className="mt-px size-4 shrink-0" aria-hidden />
      <span>{status.text}</span>
    </div>
  );
}

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-[18px] shrink-0" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>
    </svg>
  );
}

export const primaryBtn =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-gold text-sm font-semibold text-gold-foreground shadow-gold transition-all hover:brightness-110 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-gold/30 disabled:cursor-not-allowed disabled:opacity-60";
export const secondaryBtn =
  "inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-md border border-input bg-field text-sm font-medium text-foreground transition-colors hover:border-foreground/25 hover:bg-field/70 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-gold/20 disabled:cursor-not-allowed disabled:opacity-60";
