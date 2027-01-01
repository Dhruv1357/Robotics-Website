import { z } from "zod";
const id = z.string().trim().min(1).max(128);
const base = { reason: z.string().trim().min(3).max(500), idempotencyKey: z.string().uuid() };
const assetFields = {
  assetTag: z.string().trim().min(2).max(80).toUpperCase().regex(/^[A-Z0-9][A-Z0-9._-]*$/, "Use letters, digits, dashes, dots or underscores."),
  serialNumber: z.string().trim().min(1).max(100).toUpperCase().nullable(),
  condition: z.enum(["EXCELLENT", "GOOD", "FAIR", "DAMAGED"]),
  storageBoxId: id.nullable(),
  notes: z.string().trim().max(500).nullable(),
};
export const createAssetSchema = z.object({ ...base, ...assetFields, equipmentId: id, storageBoxId: id, physicallyPresent: z.literal(true) }).strict();
export const updateAssetSchema = z.object({ ...base, ...assetFields,
  status: z.enum(["UNVERIFIED", "AVAILABLE", "DAMAGED", "LOST", "UNDER_REPAIR", "RETIRED"]),
  expectedUpdatedAt: z.string().datetime(),
  confirmRetirement: z.literal(true).optional(),
}).strict().refine(data => data.status !== "RETIRED" || data.confirmRetirement === true, "Confirm retirement explicitly.");
export const verifyAssetStockSchema = z.object({ ...base,
  expectedAssets: z.array(z.object({ id, updatedAt: z.string().datetime() }).strict()).max(1000),
  confirmedComplete: z.literal(true),
}).strict().refine(data => new Set(data.expectedAssets.map(a => a.id)).size === data.expectedAssets.length, "Duplicate asset in verification.");
export type CreateAssetInput = z.infer<typeof createAssetSchema>;
export type UpdateAssetInput = z.infer<typeof updateAssetSchema>;
export type VerifyAssetStockInput = z.infer<typeof verifyAssetStockSchema>;
