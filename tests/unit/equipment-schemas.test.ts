import { describe, expect, it } from "vitest";
import {
  createEquipmentSchema,
  normalizeEquipmentName,
  updateEquipmentSchema,
} from "@/schemas/equipment";

describe("Equipment Catalog Zod Schemas", () => {
  it("normalizes equipment names consistently", () => {
    expect(normalizeEquipmentName("  Arduino   Uno  R4 ")).toBe(
      "arduino uno r4"
    );
  });

  it("validates createEquipmentSchema and rejects negative thresholds or invalid trackingType", () => {
    const valid = createEquipmentSchema.safeParse({
      name: "Ultrasonic Sensor HC-SR04",
      categoryId: "cat_123",
      trackingType: "QUANTITY",
      unit: "pcs",
      minStockThreshold: 5,
    });
    expect(valid.success).toBe(true);

    expect(
      createEquipmentSchema.safeParse({
        name: "Sensor",
        categoryId: "cat_123",
        trackingType: "QUANTITY",
        minStockThreshold: -1,
      }).success
    ).toBe(false);

    expect(
      createEquipmentSchema.safeParse({
        name: "Drone",
        categoryId: "cat_123",
        trackingType: "BULK",
      }).success
    ).toBe(false);
  });

  it("does not allow client-supplied stockVerified or quantity overrides in create/update schemas", () => {
    const parsed = createEquipmentSchema.safeParse({
      name: "ESP32 DevKit",
      categoryId: "cat_123",
      trackingType: "QUANTITY",
      stockVerified: true,
      availableQty: 50,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect("stockVerified" in parsed.data).toBe(false);
      expect("availableQty" in parsed.data).toBe(false);
    }
  });

  it("requires at least one field in updateEquipmentSchema", () => {
    expect(updateEquipmentSchema.safeParse({}).success).toBe(false);
    expect(updateEquipmentSchema.safeParse({ isActive: false }).success).toBe(
      true
    );
  });
});
