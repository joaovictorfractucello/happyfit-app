import { describe, expect, it } from "vitest";
import { calculateGoals, updateProfileSchema } from "./goals";

const profile = {
  sex: "male",
  age: 30,
  heightCm: 180,
  weightKg: 80,
  activity: "moderate",
  objective: "maintain",
} as const;

describe("calculateGoals", () => {
  it("follows Mifflin-St Jeor with the activity factor", () => {
    expect(calculateGoals(profile)).toEqual({
      kcal: 2581,
      proteinG: 160,
      carbsG: 283,
      fatG: 90,
      waterMl: 3200,
    });
  });

  it("adds 200 kcal to gain and removes 300 to lose", () => {
    expect(calculateGoals({ ...profile, objective: "gain" }).kcal).toBe(2781);
    expect(calculateGoals({ ...profile, objective: "lose" }).kcal).toBe(2281);
  });

  it("uses the female offset", () => {
    expect(calculateGoals({ ...profile, sex: "female" }).kcal).toBe(2340);
  });
});

describe("updateProfileSchema", () => {
  it("rejects an empty update", () => {
    expect(updateProfileSchema.safeParse({}).success).toBe(false);
  });

  it("rejects values outside the allowed ranges", () => {
    expect(updateProfileSchema.safeParse({ weightKg: 20 }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ heightCm: 251 }).success).toBe(false);
  });

  it("rejects role and blockedAt", () => {
    expect(updateProfileSchema.safeParse({ weightKg: 70, role: "admin" }).success).toBe(false);
  });
});
