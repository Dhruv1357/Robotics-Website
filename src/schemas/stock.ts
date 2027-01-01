import { z } from "zod";

const id = z.string().trim().min(1).max(128);
const quantity = z.number().int().min(0).max(1_000_000);
const base = { reason: z.string().trim().min(3).max(500), idempotencyKey: z.string().uuid() };

export const adjustStockSchema = z.discriminatedUnion("mode", [
  z.object({ ...base, mode: z.literal("verify"), locations: z.array(z.object({
    storageBoxId: id, quantity,
  }).strict()).min(1).max(100), confirmedComplete: z.literal(true) }).strict(),
  z.object({ ...base, mode: z.literal("adjust"), storageBoxId: id,
    quantity, expectedQuantity: quantity.nullable() }).strict(),
]).superRefine((data, ctx) => {
  if (data.mode === "verify" && new Set(data.locations.map(x => x.storageBoxId)).size !== data.locations.length) {
    ctx.addIssue({ code: "custom", path: ["locations"], message: "Each storage box must appear only once." });
  }
});

export const transferStockSchema = z.object({ ...base, equipmentId: id,
  fromBoxId: id, toBoxId: id, quantity: quantity.min(1), expectedFromQuantity: quantity,
  expectedToQuantity: quantity.nullable(),
}).strict().refine(x => x.fromBoxId !== x.toBoxId, { path: ["toBoxId"], message: "Choose two different boxes." });

export type AdjustStockInput = z.infer<typeof adjustStockSchema>;
export type TransferStockInput = z.infer<typeof transferStockSchema>;

export const verifyBoxSchema = z.object({
  expectedUpdatedAt: z.string().datetime(), confirmedComplete: z.literal(true),
  reason: z.string().trim().min(3).max(500),
}).strict();
export type VerifyBoxInput = z.infer<typeof verifyBoxSchema>;
