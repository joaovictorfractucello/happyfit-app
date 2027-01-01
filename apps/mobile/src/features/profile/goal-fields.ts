import type { Goals } from "@happyfit/shared";
import { formatInteger, formatLiters } from "../day/format";

export type GoalField = {
  key: keyof Goals;
  label: string;
  unit: string;
  range: string;
  format: (value: number) => string;
};

const formatGrams = (value: number) => `${formatInteger(value)} g`;

export const GOAL_FIELDS: GoalField[] = [
  {
    key: "kcal",
    label: "Calorias",
    unit: "kcal",
    range: "De 800 a 6.000 kcal.",
    format: (value) => `${formatInteger(value)} kcal`,
  },
  { key: "proteinG", label: "Proteína", unit: "g", range: "De 0 a 500 g.", format: formatGrams },
  { key: "carbsG", label: "Carboidrato", unit: "g", range: "De 0 a 1.000 g.", format: formatGrams },
  { key: "fatG", label: "Gordura", unit: "g", range: "De 0 a 400 g.", format: formatGrams },
  {
    key: "waterMl",
    label: "Água",
    unit: "ml",
    range: "De 500 a 10.000 ml.",
    format: formatLiters,
  },
  {
    key: "sleepGoalHours",
    label: "Sono",
    unit: "horas",
    range: "De 6 a 9 horas.",
    format: (value) => `${value} horas`,
  },
];
