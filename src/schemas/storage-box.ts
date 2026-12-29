import { z } from "zod";

export function normalizeBoxCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, "-");
}

const boxCodeRegex = /^[A-Z0-9][A-Z0-9._-]*$/;

export const createStorageBoxSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Box code must be at least 2 characters.")
    .max(40, "Box code is too long.")
    .transform(normalizeBoxCode)
    .refine(
      (val) => boxCodeRegex.test(val),
      "Box code must contain letters, numbers, hyphens, dots, or underscores."
    ),
  name: z
    .string()
    .trim()
    .min(2, "Box name must be at least 2 characters.")
    .max(100, "Box name is too long."),
  physicalLocation: z
    .string()
    .trim()
    .min(2, "Physical location is required.")
    .max(160, "Physical location is too long."),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer.")
    .optional()
    .nullable(),
  notes: z
    .string()
    .trim()
    .max(500, "Notes must be 500 characters or fewer.")
    .optional()
    .nullable(),
});

export const updateStorageBoxSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(2, "Box code must be at least 2 characters.")
      .max(40, "Box code is too long.")
      .transform(normalizeBoxCode)
      .refine(
        (val) => boxCodeRegex.test(val),
        "Box code must contain letters, numbers, hyphens, dots, or underscores."
      )
      .optional(),
    name: z
      .string()
      .trim()
      .min(2, "Box name must be at least 2 characters.")
      .max(100, "Box name is too long.")
      .optional(),
    physicalLocation: z
      .string()
      .trim()
      .min(2, "Physical location is required.")
      .max(160, "Physical location is too long.")
      .optional(),
    description: z
      .string()
      .trim()
      .max(500, "Description must be 500 characters or fewer.")
      .optional()
      .nullable(),
    notes: z
      .string()
      .trim()
      .max(500, "Notes must be 500 characters or fewer.")
      .optional()
      .nullable(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });

export type CreateStorageBoxInput = z.infer<typeof createStorageBoxSchema>;
export type UpdateStorageBoxInput = z.infer<typeof updateStorageBoxSchema>;
