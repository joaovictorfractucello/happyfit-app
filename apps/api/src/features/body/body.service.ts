import type { BodyMeasure, BodyMeasureInput } from "@happyfit/shared";
import { prisma } from "../../lib/prisma";
import { assertInDiaryWindow } from "../days/days.service";

const measureFields = { date: true, weightKg: true, waistCm: true } as const;

export function listMeasures(userId: string): Promise<BodyMeasure[]> {
  return prisma.bodyMeasure.findMany({
    where: { userId },
    select: measureFields,
    orderBy: { date: "asc" },
  });
}

export async function saveMeasure(
  userId: string,
  date: string,
  { weightKg, waistCm }: BodyMeasureInput,
): Promise<BodyMeasure> {
  assertInDiaryWindow(date, new Date());
  return prisma.bodyMeasure.upsert({
    where: { userId_date: { userId, date } },
    create: { userId, date, weightKg, waistCm },
    update: { weightKg, waistCm },
    select: measureFields,
  });
}
