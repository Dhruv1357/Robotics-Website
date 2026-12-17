import { z } from "zod";

export const userRoleSchema = z.enum(["member", "coordinator", "admin"]);

export const devLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid college email address."),
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name is too long.")
    .optional(),
  studentId: z
    .string()
    .trim()
    .min(2, "Student ID must be at least 2 characters.")
    .max(40, "Student ID is too long.")
    .optional(),
  department: z.string().trim().max(80).optional(),
  academicYear: z.string().trim().max(40).optional(),
});

export const bootstrapAdminSchema = z.object({
  email: z.string().trim().email("Enter a valid administrator email address."),
  fullName: z.string().trim().min(2).max(120).optional(),
  studentId: z.string().trim().min(2).max(40).optional(),
  allowedDomains: z
    .array(
      z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/, "Invalid domain format.")
    )
    .optional(),
});

export type DevLoginInput = z.infer<typeof devLoginSchema>;
export type BootstrapAdminInput = z.infer<typeof bootstrapAdminSchema>;
