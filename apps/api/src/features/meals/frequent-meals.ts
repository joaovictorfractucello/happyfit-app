const MAX_FREQUENT_MEALS = 10;

type MealWithNames = { items: { name: string }[] };

function dishKey(meal: MealWithNames): string {
  return JSON.stringify(meal.items.map((item) => item.name.trim().toLowerCase()).sort());
}

export function pickFrequentMeals<T extends MealWithNames>(mealsNewestFirst: T[]): T[] {
  const dishes = new Map<string, { latest: T; timesEaten: number }>();
  for (const meal of mealsNewestFirst) {
    const key = dishKey(meal);
    const dish = dishes.get(key);
    if (dish) dish.timesEaten += 1;
    else dishes.set(key, { latest: meal, timesEaten: 1 });
  }
  return [...dishes.values()]
    .sort((a, b) => b.timesEaten - a.timesEaten)
    .slice(0, MAX_FREQUENT_MEALS)
    .map((dish) => dish.latest);
}
