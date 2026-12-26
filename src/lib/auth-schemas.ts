import { z } from "zod";

export const ROLES = [
  "Factory Owner",
  "Factory Manager",
  "Production Manager",
  "Inventory Manager",
  "Financial Administrator",
  "Authorized Employee",
] as const;

const email = z.string().trim().min(1, "Email address is required").max(255, "Email is too long").email("Enter a valid email address");
const role = z.enum(ROLES, { message: "Select your workspace role" });

export const passwordRules = [
  { id: "len", label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { id: "upper", label: "1 uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { id: "num", label: "1 number", test: (p: string) => /\d/.test(p) },
];

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Password is required").max(128),
  role,
});

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100, "Full name is too long"),
    email,
    role,
    password: z
      .string()
      .max(128, "Password is too long")
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password needs at least 1 uppercase letter")
      .regex(/\d/, "Password needs at least 1 number"),
    confirmPassword: z.string().min(1, "Confirm your password"),
    intent: z.enum(["create", "join"], { message: "Choose how you'll onboard" }),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

export const recoverySchema = z.object({ email });

export type FieldErrors = Record<string, string>;

export function toFieldErrors(err: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const i of err.issues) {
    const k = String(i.path[0] ?? "form");
    if (!out[k]) out[k] = i.message;
  }
  return out;
}
