import { z } from "zod";
import { MAX_MEAL_ITEMS, mealItemSchema } from "./diary";

export const MAX_DESCRIPTION_LENGTH = 500;
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

const maxPhotoBase64Length = Math.ceil(MAX_PHOTO_BYTES / 3) * 4;

export const analysisInputSchema = z
  .strictObject({
    photo: z.string().min(1).max(maxPhotoBase64Length),
    text: z.string().trim().min(1).max(MAX_DESCRIPTION_LENGTH),
  })
  .partial()
  .refine((value) => value.photo !== undefined || value.text !== undefined);

export const estimateSchema = z.strictObject({
  items: z.array(mealItemSchema).max(MAX_MEAL_ITEMS),
});

export type AnalysisInput = z.infer<typeof analysisInputSchema>;
export type Estimate = z.infer<typeof estimateSchema>;
export type AnalysisQuota = { limit: number; remaining: number };
export type AnalysisResult = Estimate & AnalysisQuota;
