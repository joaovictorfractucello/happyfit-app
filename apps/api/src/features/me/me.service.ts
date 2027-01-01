import {
  ADULT_AGE,
  GENERIC_GOALS,
  POLICY_VERSION,
  ageOn,
  calculateGoals,
  todayInReferenceZone,
  type Goals,
  type ProfileInput,
} from "@happyfit/shared";
import type { z } from "zod";
import type { consentSchema, updateProfileSchema } from "@happyfit/shared";
import type { User } from "../../generated/prisma/client";
import type { ConsentType } from "../../generated/prisma/enums";
import { AccountBlockedError, ValidationError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import { logSecurityEvent } from "../../lib/security-log";

const MAX_AGE = 120;
const GOAL_KEYS = ["kcal", "proteinG", "carbsG", "fatG", "waterMl", "sleepGoalHours"] as const;
const BODY_KEYS = ["birthDate", "sex", "heightCm", "weightKg", "activity", "objective"] as const;
const CONSENT_TYPES: Record<string, ConsentType> = {
  health: "HEALTH",
  terms: "TERMS",
  age18: "AGE18",
  ai: "AI",
};

type ConsentInput = z.output<typeof consentSchema>;
type UpdateProfileInput = z.output<typeof updateProfileSchema>;

async function assertAdultAndValid(user: User, birthDate: string, ip: string, now: Date) {
  const age = ageOn(birthDate, todayInReferenceZone(now));
  if (age < 0 || age > MAX_AGE)
    throw new ValidationError([{ path: "birthDate", message: "Data inválida." }]);
  if (age >= ADULT_AGE) return age;

  await prisma.user.update({ where: { id: user.id }, data: { blockedAt: now } });
  logSecurityEvent("account_blocked_minor", { userId: user.id, ip });
  throw new AccountBlockedError();
}

export async function updateName(userId: string, name: string) {
  await prisma.user.update({ where: { id: userId }, data: { name } });
}

export async function recordConsents(userId: string, input: ConsentInput, ip: string) {
  const data = Object.entries(input)
    .filter(([, accepted]) => accepted === true)
    .map(([key]) => ({
      userId,
      type: CONSENT_TYPES[key] as ConsentType,
      policyVersion: POLICY_VERSION,
    }));
  await prisma.consent.createMany({ data, skipDuplicates: true });
  logSecurityEvent("consent_recorded", { userId, ip });
}

export async function withdrawAiConsent(userId: string, ip: string) {
  await prisma.consent.deleteMany({ where: { userId, type: "AI" } });
  logSecurityEvent("consent_withdrawn", { userId, ip });
}

export async function suggestGoals(user: User, input: ProfileInput, ip: string, now = new Date()) {
  const { birthDate, ...body } = input;
  const age = await assertAdultAndValid(user, birthDate, ip, now);
  const profile = await prisma.profile.findUnique({ where: { userId: user.id } });
  return {
    ...calculateGoals({ ...body, age }),
    sleepGoalHours: profile?.sleepGoalHours ?? GENERIC_GOALS.sleepGoalHours,
  };
}

export async function updateProfile(
  user: User,
  input: UpdateProfileInput,
  ip: string,
  now = new Date(),
) {
  const existing = await prisma.profile.findUnique({ where: { userId: user.id } });
  const merged = {
    birthDate: input.birthDate ?? existing?.birthDate ?? null,
    sex: input.sex ?? existing?.sex ?? null,
    heightCm: input.heightCm ?? existing?.heightCm ?? null,
    weightKg: input.weightKg ?? existing?.weightKg ?? null,
    activity: input.activity ?? existing?.activity ?? null,
    objective: input.objective ?? existing?.objective ?? null,
  };

  if (input.birthDate) await assertAdultAndValid(user, input.birthDate, ip, now);

  let goals: Goals = existing
    ? {
        kcal: existing.kcal,
        proteinG: existing.proteinG,
        carbsG: existing.carbsG,
        fatG: existing.fatG,
        waterMl: existing.waterMl,
        sleepGoalHours: existing.sleepGoalHours,
      }
    : GENERIC_GOALS;

  const changedGoals = GOAL_KEYS.some((key) => input[key] !== undefined);
  const changedBody = BODY_KEYS.some((key) => input[key] !== undefined);
  if (changedGoals) {
    goals = {
      kcal: input.kcal ?? goals.kcal,
      proteinG: input.proteinG ?? goals.proteinG,
      carbsG: input.carbsG ?? goals.carbsG,
      fatG: input.fatG ?? goals.fatG,
      waterMl: input.waterMl ?? goals.waterMl,
      sleepGoalHours: input.sleepGoalHours ?? goals.sleepGoalHours,
    };
  } else if (
    changedBody &&
    merged.birthDate &&
    merged.sex &&
    merged.heightCm !== null &&
    merged.weightKg !== null &&
    merged.activity &&
    merged.objective
  ) {
    const age = ageOn(merged.birthDate, todayInReferenceZone(now));
    goals = {
      ...goals,
      ...calculateGoals({
        sex: merged.sex,
        heightCm: merged.heightCm,
        weightKg: merged.weightKg,
        activity: merged.activity,
        objective: merged.objective,
        age,
      }),
    };
  }

  const data = { ...merged, ...goals };
  await prisma.profile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...data },
    update: data,
  });
}
