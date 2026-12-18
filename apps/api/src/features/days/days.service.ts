import { GENERIC_GOALS, calculateDayXp, isInDiaryEditWindow, type Goals } from "@happyfit/shared";
import type { z } from "zod";
import type { updateDaySchema } from "@happyfit/shared";
import { DateOutOfWindowError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import { presentMeal } from "../meals/meal.presenter";

type UpdateDayInput = z.output<typeof updateDaySchema>;

export function assertInDiaryWindow(date: string, now: Date) {
  if (!isInDiaryEditWindow(date, now)) throw new DateOutOfWindowError();
}

export async function currentGoals(userId: string): Promise<Goals> {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  return profile
    ? {
        kcal: profile.kcal,
        proteinG: profile.proteinG,
        carbsG: profile.carbsG,
        fatG: profile.fatG,
        waterMl: profile.waterMl,
      }
    : GENERIC_GOALS;
}

export function goalsSnapshot(goals: Goals) {
  return { kcalGoal: goals.kcal, proteinGoal: goals.proteinG, waterGoal: goals.waterMl };
}

export async function ensureDailyLog(userId: string, date: string) {
  const goals = await currentGoals(userId);
  await prisma.dailyLog.upsert({
    where: { userId_date: { userId, date } },
    create: { userId, date, ...goalsSnapshot(goals) },
    update: {},
  });
}

export async function getDay(userId: string, date: string) {
  const [log, meals, goals] = await Promise.all([
    prisma.dailyLog.findUnique({ where: { userId_date: { userId, date } } }),
    prisma.meal.findMany({
      where: { userId, date },
      include: { items: true },
      orderBy: { createdAt: "asc" },
    }),
    currentGoals(userId),
  ]);

  const items = meals.flatMap((meal) => meal.items);
  const sum = (pick: (item: (typeof items)[number]) => number) =>
    items.reduce((total, item) => total + pick(item), 0);
  const totals = {
    kcal: sum((item) => item.kcal),
    proteinG: sum((item) => item.proteinG),
    carbsG: sum((item) => item.carbsG),
    fatG: sum((item) => item.fatG),
  };

  const waterMl = log?.waterMl ?? 0;
  const sleepHours = log?.sleepHours ?? null;
  const dayGoals = log
    ? { ...goals, kcal: log.kcalGoal, proteinG: log.proteinGoal, waterMl: log.waterGoal }
    : goals;
  const xp = calculateDayXp(
    { kcal: totals.kcal, proteinG: totals.proteinG, sleepHours, waterMl },
    { kcalGoal: dayGoals.kcal, proteinGoal: dayGoals.proteinG, waterGoal: dayGoals.waterMl },
  );

  return {
    date,
    waterMl,
    creatine: log?.creatine ?? false,
    sleepHours,
    goals: dayGoals,
    totals,
    meals: meals.map(presentMeal),
    xp: { ...xp, total: xp.food + xp.sleep + xp.water },
  };
}

export async function updateDay(
  userId: string,
  date: string,
  input: UpdateDayInput,
  now = new Date(),
) {
  assertInDiaryWindow(date, now);
  const goals = await currentGoals(userId);
  await prisma.dailyLog.upsert({
    where: { userId_date: { userId, date } },
    create: { userId, date, ...goalsSnapshot(goals), ...input },
    update: input,
  });
  return getDay(userId, date);
}
