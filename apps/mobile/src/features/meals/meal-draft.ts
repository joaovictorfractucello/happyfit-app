import { mealItemSchema, scaleNutrients, type MealItemInput } from "@happyfit/shared";

export const NUTRIENT_FIELDS = ["kcal", "proteinG", "carbsG", "fatG"] as const;

type NumberField = "grams" | (typeof NUTRIENT_FIELDS)[number];

export type DraftItem = { key: string; name: string } & Record<NumberField, string>;

let nextKey = 0;

export function emptyDraftItem(): DraftItem {
  nextKey += 1;
  return {
    key: `item-${nextKey}`,
    name: "",
    grams: "",
    kcal: "",
    proteinG: "",
    carbsG: "",
    fatG: "",
  };
}

export function draftFromEstimate(items: MealItemInput[]): DraftItem[] {
  return items.map((item) => ({
    ...emptyDraftItem(),
    name: item.name,
    grams: formatDecimal(item.grams),
    kcal: formatDecimal(item.kcal),
    proteinG: formatDecimal(item.proteinG),
    carbsG: formatDecimal(item.carbsG),
    fatG: formatDecimal(item.fatG),
  }));
}

export function parseDecimal(text: string): number {
  const trimmed = text.trim().replace(",", ".");
  return trimmed === "" ? 0 : Number(trimmed);
}

function formatDecimal(value: number): string {
  return String(value).replace(".", ",");
}

export function rescaleToGrams(item: DraftItem, previousGrams: number): DraftItem {
  const grams = parseDecimal(item.grams);
  if (!Number.isFinite(grams) || previousGrams <= 0 || grams === previousGrams) return item;
  const scaled = scaleNutrients(
    {
      kcal: parseDecimal(item.kcal),
      proteinG: parseDecimal(item.proteinG),
      carbsG: parseDecimal(item.carbsG),
      fatG: parseDecimal(item.fatG),
    },
    previousGrams,
    grams,
  );
  return {
    ...item,
    kcal: formatDecimal(scaled.kcal),
    proteinG: formatDecimal(scaled.proteinG),
    carbsG: formatDecimal(scaled.carbsG),
    fatG: formatDecimal(scaled.fatG),
  };
}

function toMealItem(item: DraftItem) {
  return {
    name: item.name,
    grams: parseDecimal(item.grams),
    kcal: parseDecimal(item.kcal),
    proteinG: parseDecimal(item.proteinG),
    carbsG: parseDecimal(item.carbsG),
    fatG: parseDecimal(item.fatG),
  };
}

export function draftTotals(items: DraftItem[]) {
  return items.map(toMealItem).reduce(
    (total, item) => ({
      kcal: total.kcal + (Number.isFinite(item.kcal) ? item.kcal : 0),
      proteinG: total.proteinG + (Number.isFinite(item.proteinG) ? item.proteinG : 0),
    }),
    { kcal: 0, proteinG: 0 },
  );
}

export type DraftCheck = { ok: true; items: MealItemInput[] } | { ok: false; message: string };

export function checkDraft(items: DraftItem[]): DraftCheck {
  if (items.some((item) => item.name.trim() === "")) {
    return { ok: false, message: "Dê um nome a cada item do prato." };
  }
  const parsed = items.map((item) => mealItemSchema.safeParse(toMealItem(item)));
  if (parsed.some((result) => !result.success)) {
    return { ok: false, message: "Confira os números: algum valor está fora do limite." };
  }
  return { ok: true, items: parsed.flatMap((result) => (result.success ? [result.data] : [])) };
}
