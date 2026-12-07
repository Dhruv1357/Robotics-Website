import { describe, expect, it } from "vitest";
import {
  bootstrapAdminSchema,
  loginFormSchema,
  registerProfileSchema,
  signUpFormSchema,
} from "@/schemas/auth";

describe("Authentication & Bootstrap Zod Schemas", () => {
  it("validates login credentials", () => {
    expect(
      loginFormSchema.safeParse({
        email: "member@college.edu",
        password: "strongpassword123",
      }).success
    ).toBe(true);

    expect(
      loginFormSchema.safeParse({
        email: "not-an-email",
        password: "short",
      }).success
    ).toBe(false);
  });

  it("requires matching passwords on sign-up", () => {
    const mismatch = signUpFormSchema.safeParse({
      fullName: "Test Student",
      studentId: "ROBO-001",
      email: "student@college.edu",
      password: "password123",
      confirmPassword: "different123",
    });
    expect(mismatch.success).toBe(false);

    const valid = signUpFormSchema.safeParse({
      fullName: "Test Student",
      studentId: "ROBO-001",
      email: "student@college.edu",
      password: "password123",
      confirmPassword: "password123",
    });
    expect(valid.success).toBe(true);
  });

  it("does not expose or accept role assignment in registerProfileSchema", () => {
    const parsed = registerProfileSchema.safeParse({
      idToken: "x".repeat(32),
      fullName: "Test Member",
      studentId: "2026CS101",
      role: "admin",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect("role" in parsed.data).toBe(false);
    }
  });

  it("validates allowedDomains format in bootstrapAdminSchema", () => {
    expect(
      bootstrapAdminSchema.safeParse({
        email: "lead@college.edu",
        allowedDomains: ["college.edu", "sub.college.edu"],
      }).success
    ).toBe(true);

    expect(
      bootstrapAdminSchema.safeParse({
        email: "lead@college.edu",
        allowedDomains: ["invalid domain"],
      }).success
    ).toBe(false);
  });
});
