import type { BodyMetric } from "@happyfit/shared";
import { formatDecimal } from "../meals/meal-draft";

export const BODY_METRICS: Record<
  BodyMetric,
  { label: string; unit: string; range: string; none: string }
> = {
  weightKg: { label: "Peso", unit: "kg", range: "De 25 a 350 kg.", none: "Nenhum peso ainda" },
  waistCm: { label: "Abdômen", unit: "cm", range: "De 40 a 250 cm.", none: "Nenhuma medida ainda" },
};

export const METRIC_KEYS = ["weightKg", "waistCm"] as const satisfies BodyMetric[];

export function isBodyMetric(value: unknown): value is BodyMetric {
  return METRIC_KEYS.some((metric) => metric === value);
}

export function formatMetric(value: number, metric: BodyMetric): string {
  return `${formatDecimal(value)} ${BODY_METRICS[metric].unit}`;
}
