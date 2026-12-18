import type { Meal, MealItem } from "../../generated/prisma/client";

export function presentMeal(meal: Meal & { items: MealItem[] }) {
  return {
    id: meal.id,
    date: meal.date,
    source: meal.source,
    createdAt: meal.createdAt,
    items: meal.items.map((item) => ({
      name: item.name,
      grams: item.grams,
      kcal: item.kcal,
      proteinG: item.proteinG,
      carbsG: item.carbsG,
      fatG: item.fatG,
    })),
  };
}
