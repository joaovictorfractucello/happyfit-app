import { z } from "zod";
import { dateField } from "./dates";

export const MAX_MEAL_ITEMS = 20;
export const MEAL_SOURCES = ["manual", "photo", "text", "repeat"] as const;

export const mealItemSchema = z.strictObject({
  name: z.string().trim().min(1).max(80),
  grams: z.number().min(0).max(5000),
  kcal: z.number().min(0).max(5000),
  proteinG: z.number().min(0).max(1000),
  carbsG: z.number().min(0).max(1000),
  fatG: z.number().min(0).max(1000),
});

const itemsField = z.array(mealItemSchema).min(1).max(MAX_MEAL_ITEMS);

export const createMealSchema = z.strictObject({
  date: dateField,
  source: z.enum(MEAL_SOURCES).default("manual"),
  items: itemsField,
});

export const updateMealSchema = z.strictObject({ items: itemsField });

const MINUTES_PER_DAY = 24 * 60;
const minuteOfDay = z
  .number()
  .int()
  .min(0)
  .max(MINUTES_PER_DAY - 1);

export function sleepHoursBetween(bedMinutes: number, wakeMinutes: number) {
  return ((wakeMinutes - bedMinutes + MINUTES_PER_DAY) % MINUTES_PER_DAY) / 60;
}

export const updateDaySchema = z
  .strictObject({
    waterMl: z.number().int().min(0).max(10_000),
    creatine: z.boolean(),
    sleepHours: z.number().min(0).max(24).nullable(),
    bedMinutes: minuteOfDay,
    wakeMinutes: minuteOfDay,
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0)
  .refine(({ bedMinutes, wakeMinutes, sleepHours }) => {
    if (bedMinutes === undefined && wakeMinutes === undefined) return true;
    if (bedMinutes === undefined || wakeMinutes === undefined) return false;
    return bedMinutes !== wakeMinutes && sleepHours === undefined;
  });

export const consentSchema = z
  .strictObject({
    health: z.literal(true),
    terms: z.literal(true),
    age18: z.literal(true),
    ai: z.literal(true),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export type MealSource = (typeof MEAL_SOURCES)[number];
export type MealItemInput = z.infer<typeof mealItemSchema>;

type Nutrients = Pick<MealItemInput, "kcal" | "proteinG" | "carbsG" | "fatG">;

export const roundToTenth = (value: number) => Math.round(value * 10) / 10;

export function scaleNutrients(
  nutrients: Nutrients,
  fromGrams: number,
  toGrams: number,
): Nutrients {
  if (fromGrams <= 0 || toGrams < 0) return nutrients;
  const factor = toGrams / fromGrams;
  return {
    kcal: roundToTenth(nutrients.kcal * factor),
    proteinG: roundToTenth(nutrients.proteinG * factor),
    carbsG: roundToTenth(nutrients.carbsG * factor),
    fatG: roundToTenth(nutrients.fatG * factor),
  };
}
export type CreateMealInput = z.infer<typeof createMealSchema>;
