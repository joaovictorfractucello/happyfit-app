import { calculateDayXp, summarizeLevels } from "@happyfit/shared";
import { prisma } from "../../lib/prisma";

export async function getLevels(userId: string) {
  const [logs, meals] = await Promise.all([
    prisma.dailyLog.findMany({ where: { userId } }),
    prisma.meal.findMany({
      where: { userId },
      select: { date: true, items: { select: { kcal: true, proteinG: true } } },
    }),
  ]);

  const totalsByDate = new Map<string, { kcal: number; proteinG: number }>();
  for (const meal of meals) {
    const totals = totalsByDate.get(meal.date) ?? { kcal: 0, proteinG: 0 };
    for (const item of meal.items) {
      totals.kcal += item.kcal;
      totals.proteinG += item.proteinG;
    }
    totalsByDate.set(meal.date, totals);
  }

  const days = logs.map((log) => {
    const totals = totalsByDate.get(log.date) ?? { kcal: 0, proteinG: 0 };
    return calculateDayXp(
      { ...totals, sleepHours: log.sleepHours, waterMl: log.waterMl },
      { kcalGoal: log.kcalGoal, proteinGoal: log.proteinGoal, waterGoal: log.waterGoal },
    );
  });
  return summarizeLevels(days);
}
