import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { countAssets, checkAssetPlacement } from "@/lib/asset-stock";
import { createAssetSchema, updateAssetSchema, verifyAssetStockSchema } from "@/schemas/asset";

const input = { reason: "Physical verification", idempotencyKey: randomUUID(), assetTag: "lab-001", serialNumber: "sn123", condition: "GOOD", storageBoxId: "box", notes: null } as const;
describe("individual asset counts and validation", () => {
  it("reconciles all verified statuses while excluding unknown and retired", () => {
    expect(countAssets([{status:"AVAILABLE"},{status:"DAMAGED"},{status:"UNDER_REPAIR"},{status:"LOST"},{status:"ISSUED"},{status:"RETIRED"},{status:"UNVERIFIED"}])).toEqual({ totalVerifiedQty: 5, availableQty: 1, issuedQty: 1, projectAllocatedQty: 0, damagedQty: 1, lostQty: 1, underRepairQty: 1 });
  });
  it("blocks inconsistent condition and placement", () => {
    expect(() => checkAssetPlacement("AVAILABLE","DAMAGED","box")).toThrow(/damaged/);
    expect(() => checkAssetPlacement("DAMAGED","GOOD","box")).toThrow(/requires/);
    expect(() => checkAssetPlacement("AVAILABLE","GOOD",null)).toThrow(/storage/);
    expect(() => checkAssetPlacement("LOST","GOOD","box")).toThrow(/must not/);
    expect(() => checkAssetPlacement("ISSUED","GOOD",null)).toThrow(/borrowing/);
    expect(() => checkAssetPlacement("RETIRED","GOOD",null)).not.toThrow();
  });
  it("normalizes tags and serials and requires physical confirmation", () => {
    expect(createAssetSchema.parse({ ...input, equipmentId:"e", physicallyPresent:true })).toMatchObject({ assetTag:"LAB-001", serialNumber:"SN123" });
    expect(createAssetSchema.safeParse({ ...input, equipmentId:"e", physicallyPresent:false }).success).toBe(false);
    expect(createAssetSchema.safeParse({ ...input, equipmentId:"e", physicallyPresent:true, status:"ISSUED" }).success).toBe(false);
  });
  it("requires confirmation for retirement and rejects issued status", () => {
    const update = { ...input, expectedUpdatedAt: new Date().toISOString(), storageBoxId: null };
    expect(updateAssetSchema.safeParse({ ...update, status:"RETIRED" }).success).toBe(false);
    expect(updateAssetSchema.safeParse({ ...update, status:"RETIRED", confirmRetirement:true }).success).toBe(true);
    expect(updateAssetSchema.safeParse({ ...update, status:"ISSUED" }).success).toBe(false);
  });
  it("validates full asset verification without duplicated IDs", () => {
    const a = { id:"a", updatedAt: new Date().toISOString() };
    expect(verifyAssetStockSchema.safeParse({ reason:"Complete count", idempotencyKey:randomUUID(), confirmedComplete:true, expectedAssets:[a,a] }).success).toBe(false);
    expect(verifyAssetStockSchema.safeParse({ reason:"Complete count", idempotencyKey:randomUUID(), confirmedComplete:true, expectedAssets:[] }).success).toBe(true);
  });
});
