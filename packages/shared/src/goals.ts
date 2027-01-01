import { z } from "zod";
import { dateField } from "./dates";

export const SEXES = ["male", "female"] as const;
export const ACTIVITIES = ["low", "moderate", "high"] as const;
export const OBJECTIVES = ["gain", "maintain", "lose"] as const;
export const ADULT_AGE = 18;

const ACTIVITY_FACTOR = { low: 1.3, moderate: 1.45, high: 1.6 } as const;
const OBJECTIVE_KCAL = { gain: 200, maintain: 0, lose: -300 } as const;
const SEX_OFFSET = { male: 5, female: -161 } as const;
const PROTEIN_G_PER_KG = 2;
const FAT_G_PER_KG = 1.13;
const WATER_ML_PER_KG = 40;
const KCAL_PER_G = { protein: 4, carbs: 4, fat: 9 } as const;

export type Sex = (typeof SEXES)[number];
export type Activity = (typeof ACTIVITIES)[number];
export type Objective = (typeof OBJECTIVES)[number];

export const SLEEP_GOAL_HOURS = { min: 6, max: 9, default: 7 } as const;

export type Goals = BodyGoals & { sleepGoalHours: number };

export type BodyGoals = {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterMl: number;
};

export const GENERIC_GOALS: Goals = {
  kcal: 2000,
  proteinG: 100,
  carbsG: 250,
  fatG: 65,
  waterMl: 2000,
  sleepGoalHours: SLEEP_GOAL_HOURS.default,
};

export const profileInputSchema = z.strictObject({
  birthDate: dateField,
  sex: z.enum(SEXES),
  heightCm: z.number().min(100).max(250),
  weightKg: z.number().min(25).max(350),
  activity: z.enum(ACTIVITIES),
  objective: z.enum(OBJECTIVES),
});

export const goalsSchema = z.strictObject({
  kcal: z.number().int().min(800).max(6000),
  proteinG: z.number().int().min(0).max(500),
  carbsG: z.number().int().min(0).max(1000),
  fatG: z.number().int().min(0).max(400),
  waterMl: z.number().int().min(500).max(10_000),
  sleepGoalHours: z.number().int().min(SLEEP_GOAL_HOURS.min).max(SLEEP_GOAL_HOURS.max),
});

export const updateProfileSchema = z
  .strictObject({ ...profileInputSchema.shape, ...goalsSchema.shape })
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export type ProfileInput = z.infer<typeof profileInputSchema>;

export function calculateGoals(
  profile: Omit<ProfileInput, "birthDate"> & { age: number },
): BodyGoals {
  const baseMetabolicRate =
    10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age + SEX_OFFSET[profile.sex];
  const kcal = Math.round(
    baseMetabolicRate * ACTIVITY_FACTOR[profile.activity] + OBJECTIVE_KCAL[profile.objective],
  );
  const proteinG = Math.round(PROTEIN_G_PER_KG * profile.weightKg);
  const fatG = Math.round(FAT_G_PER_KG * profile.weightKg);
  const carbsKcal = kcal - proteinG * KCAL_PER_G.protein - fatG * KCAL_PER_G.fat;
  return {
    kcal,
    proteinG,
    carbsG: Math.max(0, Math.round(carbsKcal / KCAL_PER_G.carbs)),
    fatG,
    waterMl: Math.round(WATER_ML_PER_KG * profile.weightKg),
  };
}
