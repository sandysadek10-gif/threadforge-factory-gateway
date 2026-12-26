import { describe, it, expect } from "vitest";
import { signUpSchema } from "@/lib/auth-schemas";
const base = { fullName: "Test User", email: "a@b.co", role: "Factory Owner", confirmPassword: "", intent: "create" };
const ok = (pw: string) => signUpSchema.safeParse({ ...base, password: pw, confirmPassword: pw }).success;
describe("password rules", () => {
  it("min 8 chars", () => expect(ok("Abcdef1")).toBe(false));
  it("needs uppercase", () => expect(ok("abcdefg1")).toBe(false));
  it("needs number", () => expect(ok("Abcdefgh")).toBe(false));
  it("accepts valid", () => expect(ok("Abcdefg1")).toBe(true));
  it("confirm must match", () => expect(signUpSchema.safeParse({ ...base, password: "Abcdefg1", confirmPassword: "Abcdefg2" }).success).toBe(false));
});
