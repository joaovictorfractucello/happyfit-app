import { describe, expect, it } from "vitest";
import { MAX_DESCRIPTION_LENGTH, analysisInputSchema, estimateSchema } from "./analysis";

describe("analysisInputSchema", () => {
  it("accepts a photo, a text or both", () => {
    expect(analysisInputSchema.safeParse({ photo: "abcd" }).success).toBe(true);
    expect(analysisInputSchema.safeParse({ text: "2 ovos" }).success).toBe(true);
    expect(analysisInputSchema.safeParse({ photo: "abcd", text: "2 ovos" }).success).toBe(true);
  });

  it("rejects an empty request, a blank or long text and unknown fields", () => {
    expect(analysisInputSchema.safeParse({}).success).toBe(false);
    expect(analysisInputSchema.safeParse({ text: "   " }).success).toBe(false);
    expect(
      analysisInputSchema.safeParse({ text: "a".repeat(MAX_DESCRIPTION_LENGTH + 1) }).success,
    ).toBe(false);
    expect(analysisInputSchema.safeParse({ text: "2 ovos", role: "admin" }).success).toBe(false);
  });
});

describe("estimateSchema", () => {
  const egg = { name: "Ovo", grams: 50, kcal: 70, proteinG: 6, carbsG: 0.5, fatG: 5 };

  it("accepts an empty plate and rejects values out of range", () => {
    expect(estimateSchema.safeParse({ items: [] }).success).toBe(true);
    expect(estimateSchema.safeParse({ items: [egg] }).success).toBe(true);
    expect(estimateSchema.safeParse({ items: [{ ...egg, kcal: 5001 }] }).success).toBe(false);
    expect(estimateSchema.safeParse({ items: [{ ...egg, grams: -1 }] }).success).toBe(false);
  });
});
