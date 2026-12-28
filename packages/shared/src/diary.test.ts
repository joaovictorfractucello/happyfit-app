import { describe, expect, it } from "vitest";
import {
  consentSchema,
  createMealSchema,
  scaleNutrients,
  updateDaySchema,
  sleepHoursBetween,
} from "./diary";

const item = { name: "Pão francês", grams: 50, kcal: 150, proteinG: 4, carbsG: 29, fatG: 1.5 };

describe("createMealSchema", () => {
  it("accepts a meal and defaults the source to manual", () => {
    const meal = createMealSchema.parse({ date: "2026-12-17", items: [item] });
    expect(meal.source).toBe("manual");
  });

  it("rejects empty meals and more than 20 items", () => {
    expect(createMealSchema.safeParse({ date: "2026-12-17", items: [] }).success).toBe(false);
    const tooMany = Array.from({ length: 21 }, () => item);
    expect(createMealSchema.safeParse({ date: "2026-12-17", items: tooMany }).success).toBe(false);
  });

  it("rejects items above 5 kg or 5000 kcal and long names", () => {
    const parse = (change: object) =>
      createMealSchema.safeParse({ date: "2026-12-17", items: [{ ...item, ...change }] }).success;
    expect(parse({ grams: 5001 })).toBe(false);
    expect(parse({ kcal: 5001 })).toBe(false);
    expect(parse({ name: "a".repeat(81) })).toBe(false);
    expect(parse({ kcal: -1 })).toBe(false);
  });

  it("rejects unknown fields and impossible dates", () => {
    expect(
      createMealSchema.safeParse({ date: "2026-12-17", items: [item], userId: "x" }).success,
    ).toBe(false);
    expect(createMealSchema.safeParse({ date: "2026-13-01", items: [item] }).success).toBe(false);
  });
});

describe("updateDaySchema", () => {
  it("accepts partial updates inside the ranges", () => {
    expect(updateDaySchema.safeParse({ waterMl: 250 }).success).toBe(true);
    expect(updateDaySchema.safeParse({ sleepHours: null }).success).toBe(true);
  });

  it("rejects water above 10 L, sleep above 24 h and empty bodies", () => {
    expect(updateDaySchema.safeParse({ waterMl: 10_001 }).success).toBe(false);
    expect(updateDaySchema.safeParse({ sleepHours: 25 }).success).toBe(false);
    expect(updateDaySchema.safeParse({}).success).toBe(false);
  });
});

describe("consentSchema", () => {
  it("accepts only true values and at least one", () => {
    expect(consentSchema.safeParse({ health: true }).success).toBe(true);
    expect(consentSchema.safeParse({ health: false }).success).toBe(false);
    expect(consentSchema.safeParse({}).success).toBe(false);
  });
});

describe("scaleNutrients", () => {
  const nutrients = { kcal: 150, proteinG: 4, carbsG: 29, fatG: 1.5 };

  it("scales every nutrient in proportion to the new weight", () => {
    expect(scaleNutrients(nutrients, 50, 75)).toEqual({
      kcal: 225,
      proteinG: 6,
      carbsG: 43.5,
      fatG: 2.3,
    });
  });

  it("keeps the values when the old weight is zero, so nothing divides by zero", () => {
    expect(scaleNutrients(nutrients, 0, 100)).toEqual(nutrients);
  });

  it("goes to zero when the new weight is zero", () => {
    expect(scaleNutrients(nutrients, 50, 0)).toEqual({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 });
  });
});

describe("sleep times", () => {
  it("counts the hours across midnight and within the same day", () => {
    expect(sleepHoursBetween(23 * 60, 6 * 60 + 30)).toBe(7.5);
    expect(sleepHoursBetween(60, 9 * 60)).toBe(8);
  });
});
