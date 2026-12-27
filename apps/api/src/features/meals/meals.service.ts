import {
  addDays,
  todayInReferenceZone,
  type CreateMealInput,
  type MealItemInput,
} from "@happyfit/shared";
import { NotFoundError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import { assertInDiaryWindow, ensureDailyLog } from "../days/days.service";
import { pickFrequentMeals } from "./frequent-meals";
import { presentFrequentMeal, presentMeal } from "./meal.presenter";

const FREQUENT_MEALS_DAYS = 30;

async function findOwnedMeal(userId: string, mealId: string) {
  const meal = await prisma.meal.findFirst({ where: { id: mealId, userId } });
  if (!meal) throw new NotFoundError();
  return meal;
}

export async function listFrequentMeals(userId: string, now = new Date()) {
  const from = addDays(todayInReferenceZone(now), 1 - FREQUENT_MEALS_DAYS);
  const meals = await prisma.meal.findMany({
    where: { userId, date: { gte: from } },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return pickFrequentMeals(meals).map(presentFrequentMeal);
}

export async function createMeal(userId: string, input: CreateMealInput, now = new Date()) {
  assertInDiaryWindow(input.date, now);
  await ensureDailyLog(userId, input.date);
  const meal = await prisma.meal.create({
    data: { userId, date: input.date, source: input.source, items: { create: input.items } },
    include: { items: true },
  });
  return presentMeal(meal);
}

export async function replaceMealItems(
  userId: string,
  mealId: string,
  items: MealItemInput[],
  now = new Date(),
) {
  const existing = await findOwnedMeal(userId, mealId);
  assertInDiaryWindow(existing.date, now);
  const [, meal] = await prisma.$transaction([
    prisma.mealItem.deleteMany({ where: { mealId: existing.id } }),
    prisma.meal.update({
      where: { id: existing.id },
      data: { items: { create: items } },
      include: { items: true },
    }),
  ]);
  return presentMeal(meal);
}

export async function deleteMeal(userId: string, mealId: string, now = new Date()) {
  const existing = await findOwnedMeal(userId, mealId);
  assertInDiaryWindow(existing.date, now);
  await prisma.meal.delete({ where: { id: existing.id } });
}
