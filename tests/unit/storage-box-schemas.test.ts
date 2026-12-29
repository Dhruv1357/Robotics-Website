import { describe, expect, it } from "vitest";
import {
  createStorageBoxSchema,
  normalizeBoxCode,
  updateStorageBoxSchema,
} from "@/schemas/storage-box";

describe("Storage Box Zod Schemas", () => {
  it("normalizes box codes to uppercase hyphenated tokens", () => {
    expect(normalizeBoxCode("  box a 01 ")).toBe("BOX-A-01");
  });

  it("validates createStorageBoxSchema and strips quantityVerificationStatus", () => {
    const parsed = createStorageBoxSchema.safeParse({
      code: "box-b2",
      name: "Sensors Bin B2",
      physicalLocation: "Rack 2, Shelf A",
      quantityVerificationStatus: "VERIFIED",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.code).toBe("BOX-B2");
      expect("quantityVerificationStatus" in parsed.data).toBe(false);
    }

    expect(
      createStorageBoxSchema.safeParse({
        code: "bad/code!",
        name: "Invalid",
        physicalLocation: "Rack 1",
      }).success
    ).toBe(false);
  });

  it("requires at least one field on updateStorageBoxSchema", () => {
    expect(updateStorageBoxSchema.safeParse({}).success).toBe(false);
    expect(updateStorageBoxSchema.safeParse({ isActive: false }).success).toBe(
      true
    );
  });
});
