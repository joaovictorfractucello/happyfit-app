import {
  GENERIC_GOALS,
  calculateDayXp,
  hasTimeArrived,
  isInDiaryEditWindow,
  referenceClock,
  sleepHoursBetween,
  type Goals,
  type Period,
} from "@happyfit/shared";
import type { z } from "zod";
import type { updateDaySchema } from "@happyfit/shared";
import { DateOutOfWindowError, FutureWakeTimeError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import { sumMealsByDate } from "../meals/meal-totals";
import { presentMeal } from "../meals/meal.presenter";

type UpdateDayInput = z.output<typeof updateDaySchema>;

// A phone can be ahead of Brasília (Fernando de Noronha, a fast clock), so the API allows an hour.
const WAKE_TOLERANCE_MS = 60 * 60_000;

function assertWakeTimeArrived(date: string, wakeMinutes: number | undefined, now: Date) {
  if (wakeMinutes === undefined) return;
  const latest = referenceClock(new Date(now.getTime() + WAKE_TOLERANCE_MS));
  if (!hasTimeArrived(date, wakeMinutes, latest)) throw new FutureWakeTimeError();
}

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
        sleepGoalHours: profile.sleepGoalHours,
      }
    : GENERIC_GOALS;
}

export function goalsSnapshot(goals: Goals) {
  return {
    kcalGoal: goals.kcal,
    proteinGoal: goals.proteinG,
    waterGoal: goals.waterMl,
    sleepGoalHours: goals.sleepGoalHours,
  };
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
    ? {
        ...goals,
        kcal: log.kcalGoal,
        proteinG: log.proteinGoal,
        waterMl: log.waterGoal,
        sleepGoalHours: log.sleepGoalHours,
      }
    : goals;
  const xp = calculateDayXp(
    { kcal: totals.kcal, proteinG: totals.proteinG, sleepHours, waterMl },
    goalsSnapshot(dayGoals),
  );

  return {
    date,
    waterMl,
    creatine: log?.creatine ?? false,
    sleepHours,
    bedMinutes: log?.bedMinutes ?? null,
    wakeMinutes: log?.wakeMinutes ?? null,
    goals: dayGoals,
    totals,
    meals: meals.map(presentMeal),
    xp: { ...xp, total: xp.food + xp.sleep + xp.water },
  };
}

export async function listRecordedDays(userId: string, { from, to }: Period) {
  const inPeriod = { userId, date: { gte: from, lte: to } };
  const [logs, meals] = await Promise.all([
    prisma.dailyLog.findMany({ where: inPeriod, orderBy: { date: "asc" } }),
    prisma.meal.findMany({
      where: inPeriod,
      select: { date: true, items: { select: { kcal: true, proteinG: true } } },
    }),
  ]);
  const totalsByDate = sumMealsByDate(meals);

  return logs
    .filter(
      (log) =>
        totalsByDate.has(log.date) || log.waterMl > 0 || log.creatine || log.sleepHours !== null,
    )
    .map((log) => ({
      date: log.date,
      kcal: totalsByDate.get(log.date)?.kcal ?? 0,
      kcalGoal: log.kcalGoal,
      waterMl: log.waterMl,
      sleepHours: log.sleepHours,
      bedMinutes: log.bedMinutes,
      wakeMinutes: log.wakeMinutes,
    }));
}

function sleepChanges(input: UpdateDayInput) {
  const { bedMinutes, wakeMinutes, sleepHours } = input;
  if (bedMinutes !== undefined && wakeMinutes !== undefined) {
    return { ...input, sleepHours: sleepHoursBetween(bedMinutes, wakeMinutes) };
  }
  if (sleepHours === undefined) return input;
  return { ...input, bedMinutes: null, wakeMinutes: null };
}

export async function updateDay(
  userId: string,
  date: string,
  input: UpdateDayInput,
  now = new Date(),
) {
  assertInDiaryWindow(date, now);
  assertWakeTimeArrived(date, input.wakeMinutes, now);
  const goals = await currentGoals(userId);
  const changes = sleepChanges(input);
  await prisma.dailyLog.upsert({
    where: { userId_date: { userId, date } },
    create: { userId, date, ...goalsSnapshot(goals), ...changes },
    update: changes,
  });
  return getDay(userId, date);
}
