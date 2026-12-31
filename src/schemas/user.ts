import { z } from "zod";
import { userRoleSchema } from "@/schemas/auth";

export const accountStatusSchema = z.enum(["active", "suspended"]);

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name is too long."),
  studentId: z
    .string()
    .trim()
    .max(40, "Student ID is too long.")
    .optional()
    .nullable(),
  department: z
    .string()
    .trim()
    .max(80, "Department name is too long.")
    .optional()
    .nullable(),
  academicYear: z
    .string()
    .trim()
    .max(40, "Academic year is too long.")
    .optional()
    .nullable(),
  phone: z
    .string()
    .trim()
    .max(24, "Phone number is too long.")
    .regex(/^[+0-9()\-\s]*$/, "Enter a valid phone number.")
    .optional()
    .nullable(),
});

export const updateUserRoleSchema = z.object({
  role: userRoleSchema,
  reason: z.string().trim().max(300).optional(),
});

export const updateUserStatusSchema = z.object({
  status: accountStatusSchema,
  reason: z.string().trim().max(300).optional(),
});

export const updateSettingsSchema = z.object({
  branding: z.object({
    labName: z
      .string()
      .trim()
      .min(2, "Lab name must be at least 2 characters.")
      .max(80, "Lab name is too long."),
    clubName: z
      .string()
      .trim()
      .min(2, "Club name must be at least 2 characters.")
      .max(100, "Club name is too long."),
    supportEmail: z
      .string()
      .trim()
      .email("Enter a valid support email address.")
      .optional()
      .nullable()
      .or(z.literal("")),
    logoUrl: z
      .string()
      .trim()
      .url("Enter a valid URL for the logo.")
      .optional()
      .nullable()
      .or(z.literal("")),
  }),
  auth: z.object({
    allowedEmailDomains: z
      .array(
        z
          .string()
          .trim()
          .toLowerCase()
          .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/, "Invalid college domain format.")
      )
      .min(0),
    requireEmailVerification: z.literal(true),
  }),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
