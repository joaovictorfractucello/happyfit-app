type MealWithItems = { date: string; items: { kcal: number; proteinG: number }[] };

export type DayTotals = { kcal: number; proteinG: number };

export function sumMealsByDate(meals: MealWithItems[]): Map<string, DayTotals> {
  const totalsByDate = new Map<string, DayTotals>();
  for (const meal of meals) {
    const totals = totalsByDate.get(meal.date) ?? { kcal: 0, proteinG: 0 };
    for (const item of meal.items) {
      totals.kcal += item.kcal;
      totals.proteinG += item.proteinG;
    }
    totalsByDate.set(meal.date, totals);
  }
  return totalsByDate;
}
