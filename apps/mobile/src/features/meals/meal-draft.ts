import { mealItemSchema, scaleNutrients, type MealItemInput } from "@happyfit/shared";

const MAX_NAME_LENGTH = 80;

export type DraftItem = { key: string; name: string; grams: string; reference: MealItemInput };

export type LabelValues = { kcal: string; proteinG: string; carbsG: string; fatG: string };

export const EMPTY_LABEL: LabelValues = { kcal: "", proteinG: "", carbsG: "", fatG: "" };

let nextKey = 0;

export function draftFromItems(items: MealItemInput[]): DraftItem[] {
  return items.map((item) => {
    nextKey += 1;
    return {
      key: `item-${nextKey}`,
      name: item.name,
      grams: formatDecimal(item.grams),
      reference: item,
    };
  });
}

export function draftFromLabel(name: string, label: LabelValues): DraftItem[] {
  return draftFromItems([
    {
      name,
      grams: 0,
      kcal: parseDecimal(label.kcal),
      proteinG: parseDecimal(label.proteinG),
      carbsG: parseDecimal(label.carbsG),
      fatG: parseDecimal(label.fatG),
    },
  ]);
}

export function parseDecimal(text: string): number {
  const trimmed = text.trim().replace(",", ".");
  return trimmed === "" ? 0 : Number(trimmed);
}

export function formatDecimal(value: number): string {
  return String(value).replace(".", ",");
}

export function hasWeight({ reference }: DraftItem): boolean {
  return reference.grams > 0;
}

export function nutrientsOf(item: DraftItem) {
  const grams = parseDecimal(item.grams);
  const { kcal, proteinG, carbsG, fatG, grams: referenceGrams } = item.reference;
  return scaleNutrients(
    { kcal, proteinG, carbsG, fatG },
    referenceGrams,
    Number.isFinite(grams) ? Math.max(grams, 0) : 0,
  );
}

function toMealItem(item: DraftItem) {
  return { name: item.name, grams: parseDecimal(item.grams), ...nutrientsOf(item) };
}

export function draftTotals(items: DraftItem[]) {
  const total = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  for (const nutrients of items.map(nutrientsOf)) {
    total.kcal += nutrients.kcal;
    total.proteinG += nutrients.proteinG;
    total.carbsG += nutrients.carbsG;
    total.fatG += nutrients.fatG;
  }
  return total;
}

function findProblem(item: DraftItem): string | null {
  const name = item.name.trim();
  if (name === "") return "Dê um nome a cada alimento.";
  if (name.length > MAX_NAME_LENGTH) return `Use um nome com até ${MAX_NAME_LENGTH} letras.`;
  if (hasWeight(item) && !(parseDecimal(item.grams) > 0)) return "Diga quantos gramas de cada um.";
  if (mealItemSchema.safeParse(toMealItem(item)).success) return null;
  return "Confira os números: algum valor está fora do limite.";
}

export function isValidDraftItem(item: DraftItem): boolean {
  return findProblem(item) === null;
}

export type DraftCheck = { ok: true; items: MealItemInput[] } | { ok: false; message: string };

export function checkDraft(items: DraftItem[]): DraftCheck {
  const problem = items.map(findProblem).find((found) => found !== null);
  if (problem) return { ok: false, message: problem };
  return { ok: true, items: items.map((item) => mealItemSchema.parse(toMealItem(item))) };
}
