import { z } from "zod";
import { roundToTenth } from "./diary";

const weightField = z.number().min(25).max(350).transform(roundToTenth);
const waistField = z.number().min(40).max(250).transform(roundToTenth);

export const bodyMeasureSchema = z
  .strictObject({ weightKg: weightField.nullable(), waistCm: waistField.nullable() })
  .refine(({ weightKg, waistCm }) => weightKg !== null || waistCm !== null);

export type BodyMeasureInput = z.output<typeof bodyMeasureSchema>;
export type BodyMeasure = BodyMeasureInput & { date: string };
export type BodyMetric = keyof BodyMeasureInput;
export type MetricPoint = { date: string; value: number };

export function metricHistory(
  measures: BodyMeasure[],
  metric: BodyMetric,
  since?: string,
): MetricPoint[] {
  return measures.flatMap((measure) => {
    const value = measure[metric];
    if (value === null || (since !== undefined && measure.date < since)) return [];
    return [{ date: measure.date, value }];
  });
}

export function metricChange(history: MetricPoint[]): number | null {
  const first = history[0];
  const last = history.at(-1);
  if (!first || !last || first === last) return null;
  return roundToTenth(last.value - first.value);
}
