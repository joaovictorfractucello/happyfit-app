import { describe, expect, it } from "vitest";
import { bodyMeasureSchema, metricChange, metricHistory, type BodyMeasure } from "./body";

describe("bodyMeasureSchema", () => {
  const accepts = (weightKg: unknown, waistCm: unknown) =>
    bodyMeasureSchema.safeParse({ weightKg, waistCm }).success;

  it("accepts one or both measures inside the ranges", () => {
    expect(accepts(74.2, 84)).toBe(true);
    expect(accepts(25, null)).toBe(true);
    expect(accepts(null, 250)).toBe(true);
  });

  it("rejects impossible values, text, both empty and unknown fields", () => {
    expect(accepts(24.9, null)).toBe(false);
    expect(accepts(351, null)).toBe(false);
    expect(accepts(null, 39)).toBe(false);
    expect(accepts(null, 251)).toBe(false);
    expect(accepts("74", null)).toBe(false);
    expect(accepts(null, null)).toBe(false);
    expect(bodyMeasureSchema.safeParse({ weightKg: 74, waistCm: null, userId: "x" }).success).toBe(
      false,
    );
  });

  it("keeps one decimal place", () => {
    expect(bodyMeasureSchema.parse({ weightKg: 74.26, waistCm: null }).weightKg).toBe(74.3);
  });
});

describe("metric history", () => {
  const measures: BodyMeasure[] = [
    { date: "2026-11-01", weightKg: 76, waistCm: null },
    { date: "2026-12-10", weightKg: 75, waistCm: 85 },
    { date: "2026-12-20", weightKg: null, waistCm: 84 },
    { date: "2026-12-28", weightKg: 74.2, waistCm: null },
  ];

  it("skips the days without that measure and the days before the period", () => {
    expect(metricHistory(measures, "waistCm").map(({ date }) => date)).toEqual([
      "2026-12-10",
      "2026-12-20",
    ]);
    expect(metricHistory(measures, "weightKg", "2026-12-10")).toHaveLength(2);
  });

  it("compares the last measure with the first of the period", () => {
    expect(metricChange(metricHistory(measures, "weightKg"))).toBe(-1.8);
    expect(metricChange(metricHistory(measures, "weightKg", "2026-12-10"))).toBe(-0.8);
  });

  it("has no change with fewer than two measures", () => {
    expect(metricChange([])).toBeNull();
    expect(metricChange([{ date: "2026-12-28", value: 74 }])).toBeNull();
  });
});
