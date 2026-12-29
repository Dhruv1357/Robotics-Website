import { z } from "zod";

export const trackingTypeSchema = z.enum(["QUANTITY", "INDIVIDUAL"]);

export function normalizeEquipmentName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

export const createEquipmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Equipment name must be at least 2 characters.")
    .max(120, "Equipment name is too long."),
  description: z
    .string()
    .trim()
    .max(1000, "Description must be 1000 characters or fewer.")
    .optional()
    .nullable(),
  categoryId: z.string().trim().min(1, "Category is required."),
  trackingType: trackingTypeSchema,
  unit: z
    .string()
    .trim()
    .min(1, "Unit is required.")
    .max(24, "Unit must be 24 characters or fewer.")
    .default("pcs"),
  minStockThreshold: z.coerce
    .number()
    .int("Minimum threshold must be a whole number.")
    .min(0, "Minimum threshold cannot be negative.")
    .max(100000)
    .default(0),
  imageRef: z
    .string()
    .trim()
    .max(500, "Image reference is too long.")
    .optional()
    .nullable()
    .or(z.literal("")),
});

export const updateEquipmentSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Equipment name must be at least 2 characters.")
      .max(120, "Equipment name is too long.")
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, "Description must be 1000 characters or fewer.")
      .optional()
      .nullable(),
    categoryId: z.string().trim().min(1, "Category is required.").optional(),
    trackingType: trackingTypeSchema.optional(),
    unit: z
      .string()
      .trim()
      .min(1, "Unit is required.")
      .max(24, "Unit must be 24 characters or fewer.")
      .optional(),
    minStockThreshold: z.coerce
      .number()
      .int("Minimum threshold must be a whole number.")
      .min(0, "Minimum threshold cannot be negative.")
      .max(100000)
      .optional(),
    imageRef: z
      .string()
      .trim()
      .max(500, "Image reference is too long.")
      .optional()
      .nullable()
      .or(z.literal("")),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });

export type CreateEquipmentInput = z.infer<typeof createEquipmentSchema>;
export type UpdateEquipmentInput = z.infer<typeof updateEquipmentSchema>;
