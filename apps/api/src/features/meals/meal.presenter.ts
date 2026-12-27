import type { Meal, MealItem } from "../../generated/prisma/client";

type MealWithItems = Meal & { items: MealItem[] };

function presentMealItem(item: MealItem) {
  return {
    name: item.name,
    grams: item.grams,
    kcal: item.kcal,
    proteinG: item.proteinG,
    carbsG: item.carbsG,
    fatG: item.fatG,
  };
}

export function presentMeal(meal: MealWithItems) {
  return {
    id: meal.id,
    date: meal.date,
    source: meal.source,
    createdAt: meal.createdAt,
    items: meal.items.map(presentMealItem),
  };
}

export function presentFrequentMeal(meal: MealWithItems) {
  return { id: meal.id, items: meal.items.map(presentMealItem) };
}
