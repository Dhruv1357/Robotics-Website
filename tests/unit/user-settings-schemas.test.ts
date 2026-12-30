import { describe, expect, it } from "vitest";
import {
  updateProfileSchema,
  updateSettingsSchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
} from "@/schemas/user";

describe("User Profile, Role & Settings Zod Schemas", () => {
  it("strips unauthorized role/status fields from updateProfileSchema", () => {
    const parsed = updateProfileSchema.safeParse({
      fullName: "Neha Verma",
      studentId: "ROBO-2026-12",
      department: "Mechatronics",
      role: "admin",
      status: "suspended",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect("role" in parsed.data).toBe(false);
      expect("status" in parsed.data).toBe(false);
    }
  });

  it("validates phone format and rejects malformed phone numbers", () => {
    expect(
      updateProfileSchema.safeParse({
        fullName: "Aarav Patel",
        phone: "+91 98765-43210",
      }).success
    ).toBe(true);

    expect(
      updateProfileSchema.safeParse({
        fullName: "Aarav Patel",
        phone: "invalid-phone!",
      }).success
    ).toBe(false);
  });

  it("validates role and status admin schemas", () => {
    expect(updateUserRoleSchema.safeParse({ role: "coordinator" }).success).toBe(
      true
    );
    expect(updateUserRoleSchema.safeParse({ role: "owner" }).success).toBe(
      false
    );
    expect(
      updateUserStatusSchema.safeParse({ status: "suspended" }).success
    ).toBe(true);
  });

  it("validates branding and allowedEmailDomains in updateSettingsSchema", () => {
    expect(
      updateSettingsSchema.safeParse({
        branding: {
          labName: "PWIOI Robotics Lab",
          clubName: "Robotics Club",
          supportEmail: "lab@pwioi.com",
          logoUrl: "",
        },
        auth: {
          allowedEmailDomains: ["pwioi.com"],
          requireEmailVerification: true,
        },
      }).success
    ).toBe(true);

    expect(
      updateSettingsSchema.safeParse({
        branding: {
          labName: "PWIOI Robotics Lab",
          clubName: "Robotics Club",
        },
        auth: {
          allowedEmailDomains: ["not a domain"],
          requireEmailVerification: true,
        },
      }).success
    ).toBe(false);
  });
  it("does not allow administrators to disable verified email", () => {
    expect(updateSettingsSchema.safeParse({
      branding: { labName: "Robotics Lab", clubName: "Robotics Club" },
      auth: { allowedEmailDomains: ["pwioi.com"], requireEmailVerification: false },
    }).success).toBe(false);
  });

});
