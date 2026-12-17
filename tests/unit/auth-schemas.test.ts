import { describe, expect, it } from "vitest";
import {
  bootstrapAdminSchema,
  devLoginSchema,
  userRoleSchema,
} from "@/schemas/auth";

describe("Authentication & Bootstrap Zod Schemas", () => {
  it("validates devLoginSchema email and optional profile fields", () => {
    expect(
      devLoginSchema.safeParse({
        email: "member@pwioi.com",
        fullName: "Test Student",
        studentId: "ROBO-001",
      }).success
    ).toBe(true);

    expect(
      devLoginSchema.safeParse({
        email: "not-an-email",
      }).success
    ).toBe(false);
  });

  it("does not expose or accept role assignment in devLoginSchema", () => {
    const parsed = devLoginSchema.safeParse({
      email: "member@pwioi.com",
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
        email: "lead@pwioi.com",
        allowedDomains: ["pwioi.com", "robotics.pwioi.com"],
      }).success
    ).toBe(true);

    expect(
      bootstrapAdminSchema.safeParse({
        email: "lead@pwioi.com",
        allowedDomains: ["invalid domain"],
      }).success
    ).toBe(false);
  });

  it("restricts userRoleSchema to the three supported roles", () => {
    expect(userRoleSchema.safeParse("member").success).toBe(true);
    expect(userRoleSchema.safeParse("coordinator").success).toBe(true);
    expect(userRoleSchema.safeParse("admin").success).toBe(true);
    expect(userRoleSchema.safeParse("superadmin").success).toBe(false);
  });
});
