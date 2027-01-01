import { GENERIC_GOALS } from "@happyfit/shared";
import { prisma } from "../../lib/prisma";

export async function getAccountView(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: {
      consents: { select: { type: true } },
      oauthAccounts: { select: { provider: true } },
      profile: true,
    },
  });
  const { profile } = user;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    blocked: user.blockedAt !== null,
    hasPassword: user.passwordHash !== null,
    hasGoogle: user.oauthAccounts.some((account) => account.provider === "google"),
    consents: [...new Set(user.consents.map((consent) => consent.type))],
    profile: profile && {
      birthDate: profile.birthDate,
      sex: profile.sex,
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      activity: profile.activity,
      objective: profile.objective,
    },
    goals: profile
      ? {
          kcal: profile.kcal,
          proteinG: profile.proteinG,
          carbsG: profile.carbsG,
          fatG: profile.fatG,
          waterMl: profile.waterMl,
          sleepGoalHours: profile.sleepGoalHours,
        }
      : GENERIC_GOALS,
    goalsAreGeneric: profile === null,
  };
}

export type AccountView = Awaited<ReturnType<typeof getAccountView>>;
