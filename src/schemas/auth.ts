import { z } from "zod";

export const userRoleSchema = z.enum(["member", "coordinator", "admin"]);

export const sessionExchangeSchema = z.object({
  idToken: z.string().min(20, "Valid Firebase ID token is required."),
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(120).optional(),
  studentId: z.string().trim().min(2, "Student ID must be at least 2 characters.").max(40).optional(),
  department: z.string().trim().max(80).optional(),
  academicYear: z.string().trim().max(40).optional(),
});

export const registerProfileSchema = z.object({
  idToken: z.string().min(20, "Valid Firebase ID token is required."),
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name is too long."),
  studentId: z
    .string()
    .trim()
    .min(2, "College / Student ID is required.")
    .max(40, "Student ID is too long."),
  department: z.string().trim().max(80).optional(),
  academicYear: z.string().trim().max(40).optional(),
});

export const loginFormSchema = z.object({
  email: z.string().trim().email("Enter a valid college email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const signUpFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120, "Full name is too long."),
    studentId: z
      .string()
      .trim()
      .min(2, "College / Student ID is required.")
      .max(40, "Student ID is too long."),
    department: z.string().trim().max(80).optional(),
    academicYear: z.string().trim().max(40).optional(),
    email: z.string().trim().email("Enter a valid college email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password is too long."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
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

export type SessionExchangeInput = z.infer<typeof sessionExchangeSchema>;
export type RegisterProfileInput = z.infer<typeof registerProfileSchema>;
export type LoginFormInput = z.infer<typeof loginFormSchema>;
export type SignUpFormInput = z.infer<typeof signUpFormSchema>;
export type BootstrapAdminInput = z.infer<typeof bootstrapAdminSchema>;
