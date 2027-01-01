import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { planStockChange, assertStockInvariant, type QuantityState } from "@/lib/stock-plan";
import { adjustStockSchema, transferStockSchema, verifyBoxSchema } from "@/schemas/stock";
const meta = () => ({ reason: "Physical count", idempotencyKey: randomUUID() });
const empty: QuantityState = { stockVerified: false, totalVerifiedQty: 0, availableQty: 0, issuedQty: 0, projectAllocatedQty: 0, damagedQty: 0, lostQty: 0, underRepairQty: 0, locations: [] };
const verify = () => planStockChange(empty, { ...meta(), mode: "verify", confirmedComplete: true, locations: [{ storageBoxId: "A", quantity: 12 }, { storageBoxId: "B", quantity: 3 }] });

describe("quantity inventory invariants", () => {
  it("verifies a complete multi-box physical count", () => {
    const result = verify();
    expect(result.action).toBe("STOCK_VERIFIED"); expect(result.delta).toBe(15);
    expect(result.after).toMatchObject({ stockVerified: true, availableQty: 15, totalVerifiedQty: 15 });
    expect(result.after.locations).toHaveLength(2);
    expect(empty.locations).toEqual([]);
  });
  it("distinguishes verified zero from unknown", () => {
    const result = planStockChange(empty, { ...meta(), mode: "verify", confirmedComplete: true, locations: [{ storageBoxId: "A", quantity: 0 }] });
    expect(result.after.stockVerified).toBe(true); expect(result.after.availableQty).toBe(0);
  });
  it("recounts an existing box and preserves other obligations", () => {
    const state = { ...verify().after, issuedQty: 2, totalVerifiedQty: 17 };
    const result = planStockChange(state, { ...meta(), mode: "adjust", storageBoxId: "A", quantity: 8, expectedQuantity: 12 });
    expect(result.action).toBe("STOCK_REMOVED"); expect(result.delta).toBe(-4);
    expect(result.after).toMatchObject({ issuedQty: 2, availableQty: 11, totalVerifiedQty: 13 });
  });
  it("creates a new independently counted box", () => {
    const state = verify().after;
    const result = planStockChange(state, { ...meta(), mode: "adjust", storageBoxId: "C", quantity: 4, expectedQuantity: null });
    expect(result.after.availableQty).toBe(19); expect(result.action).toBe("STOCK_ADDED");
  });
  it("transfers atomically without changing aggregate totals", () => {
    const result = planStockChange(verify().after, { ...meta(), mode: "transfer", equipmentId: "equipment", fromBoxId: "A", toBoxId: "B", quantity: 7, expectedFromQuantity: 12, expectedToQuantity: 3 });
    expect(result.after.availableQty).toBe(15); expect(result.after.totalVerifiedQty).toBe(15);
    expect(result.after.locations.map(x => x.quantityAvailable)).toEqual([5,10]);
    expect(result.delta).toBe(0); expect(result.action).toBe("STOCK_TRANSFERRED");
  });
  it("rejects stale counts or insufficient units", () => {
    const state = verify().after;
    expect(() => planStockChange(state, { ...meta(), mode: "adjust", storageBoxId: "A", quantity: 8, expectedQuantity: 11 })).toThrow(/changed/);
    expect(() => planStockChange(state, { ...meta(), mode: "transfer", equipmentId: "e", fromBoxId: "A", toBoxId: "B", quantity: 13, expectedFromQuantity: 12, expectedToQuantity: 3 })).toThrow(/insufficient/);
    expect(state.locations.map(x => x.quantityAvailable)).toEqual([12,3]);
  });
  it("rejects re-verification or unverified adjustment", () => {
    expect(() => planStockChange(verify().after, { ...meta(), mode: "verify", confirmedComplete: true, locations: [{ storageBoxId: "A", quantity: 5 }] })).toThrow(/already verified/);
    expect(() => planStockChange(empty, { ...meta(), mode: "adjust", storageBoxId: "A", quantity: 5, expectedQuantity: null })).toThrow(/First verify/);
  });
  it("fails closed on inconsistent stored totals or unknown locations", () => {
    expect(() => assertStockInvariant({ ...verify().after, availableQty: 16 })).toThrow(/reconcile/);
    expect(() => assertStockInvariant({ ...empty, availableQty: 1 })).toThrow(/existing counts/);
  });
  it("rejects aggregate overflow and duplicate initial boxes", () => {
    expect(() => planStockChange(empty, { ...meta(), mode: "verify", confirmedComplete: true, locations: [{ storageBoxId: "A", quantity: 1_000_000 }, { storageBoxId: "B", quantity: 1 }] })).toThrow(/limit/);
    expect(() => planStockChange(empty, { ...meta(), mode: "verify", confirmedComplete: true, locations: [{ storageBoxId: "A", quantity: 1 }, { storageBoxId: "A", quantity: 1 }] })).toThrow(/repeat/);
  });
  it("validates complete confirmation, integers, strict fields and distinct boxes", () => {
    expect(adjustStockSchema.safeParse({ ...meta(), mode: "verify", confirmedComplete: false, locations: [{ storageBoxId: "A", quantity: 5 }] }).success).toBe(false);
    expect(adjustStockSchema.safeParse({ ...meta(), mode: "adjust", storageBoxId: "A", quantity: -1, expectedQuantity: null }).success).toBe(false);
    expect(adjustStockSchema.safeParse({ ...meta(), mode: "adjust", storageBoxId: "A", quantity: 0.5, expectedQuantity: null }).success).toBe(false);
    expect(adjustStockSchema.safeParse({ ...meta(), mode: "adjust", storageBoxId: "A", quantity: 3, expectedQuantity: null, actorId: "spoof" }).success).toBe(false);
    expect(transferStockSchema.safeParse({ ...meta(), equipmentId: "e", fromBoxId: "A", toBoxId: "A", quantity: 1, expectedFromQuantity: 3, expectedToQuantity: 3 }).success).toBe(false);
    expect(verifyBoxSchema.safeParse({ reason: "count complete", expectedUpdatedAt: new Date().toISOString(), confirmedComplete: false }).success).toBe(false);
  });
});
