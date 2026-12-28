import { prisma } from "../../lib/prisma";
import { consumeRateLimit } from "../../lib/rate-limit";
import { logSecurityEvent } from "../../lib/security-log";

export async function exportAccountData(userId: string, ip: string) {
  await consumeRateLimit("exportPerUser", userId);
  const account = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      createdAt: true,
      emailVerifiedAt: true,
      blockedAt: true,
      oauthAccounts: { select: { provider: true, createdAt: true } },
      consents: {
        select: { type: true, policyVersion: true, acceptedAt: true },
        orderBy: { acceptedAt: "asc" },
      },
      profile: { omit: { userId: true } },
      dailyLogs: { omit: { id: true, userId: true }, orderBy: { date: "asc" } },
      meals: {
        select: {
          date: true,
          source: true,
          createdAt: true,
          items: { omit: { id: true, mealId: true } },
        },
        orderBy: { createdAt: "asc" },
      },
      bodyMeasures: { omit: { userId: true }, orderBy: { date: "asc" } },
      aiUsage: { select: { date: true, count: true }, orderBy: { date: "asc" } },
    },
  });
  logSecurityEvent("data_exported", { userId, ip });
  return { exportedAt: new Date(), ...account };
}
