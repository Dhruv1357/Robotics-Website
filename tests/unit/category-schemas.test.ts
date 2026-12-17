import { describe, expect, it } from "vitest";
import {
  createCategorySchema,
  slugifyCategoryName,
  updateCategorySchema,
} from "@/schemas/category";

describe("Category Management Zod Schemas", () => {
  it("slugifies category names cleanly", () => {
    expect(slugifyCategoryName("  DC Motors & Actuators! ")).toBe(
      "dc-motors-actuators"
    );
  });

  it("validates createCategorySchema and rejects invalid slugs or short names", () => {
    expect(
      createCategorySchema.safeParse({
        name: "Microcontrollers",
        description: "Arduino, ESP32, STM32 boards",
      }).success
    ).toBe(true);

    expect(
      createCategorySchema.safeParse({
        name: "A",
      }).success
    ).toBe(false);

    expect(
      createCategorySchema.safeParse({
        name: "Sensors",
        slug: "Invalid Slug!",
      }).success
    ).toBe(false);
  });

  it("requires at least one field on updateCategorySchema", () => {
    expect(updateCategorySchema.safeParse({}).success).toBe(false);
    expect(updateCategorySchema.safeParse({ isActive: false }).success).toBe(
      true
    );
  });
});
