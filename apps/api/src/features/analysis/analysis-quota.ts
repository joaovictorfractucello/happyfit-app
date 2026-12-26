import type { AnalysisQuota } from "@happyfit/shared";
import { env } from "../../config/env";
import type { Prisma, User } from "../../generated/prisma/client";
import { AnalysisQuotaExceededError, GlobalAnalysisQuotaExceededError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";

type QuotaUser = Pick<User, "id" | "role">;
type Database = Pick<Prisma.TransactionClient, "aiUsage">;

async function countLeftForUser(db: Database, { id, role }: QuotaUser, date: string) {
  const usage = await db.aiUsage.findUnique({ where: { userId_date: { userId: id, date } } });
  return Math.max(0, env.aiDailyLimits[role] - (usage?.count ?? 0));
}

async function countLeftForEveryone(db: Database, { role }: QuotaUser, date: string) {
  if (role === "admin") return Infinity;
  const { _sum } = await db.aiUsage.aggregate({
    where: { date, user: { role: { not: "admin" } } },
    _sum: { count: true },
  });
  return Math.max(0, env.aiGlobalDailyLimit - (_sum.count ?? 0));
}

export async function getQuota(user: QuotaUser, date: string): Promise<AnalysisQuota> {
  const [own, shared] = await Promise.all([
    countLeftForUser(prisma, user, date),
    countLeftForEveryone(prisma, user, date),
  ]);
  return { limit: env.aiDailyLimits[user.role], remaining: Math.min(own, shared) };
}

export async function reserveAnalysis(user: QuotaUser, date: string): Promise<AnalysisQuota> {
  const limit = env.aiDailyLimits[user.role];
  return prisma.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`ai-usage:${date}`}))`;
      const own = await countLeftForUser(tx, user, date);
      if (own === 0) throw new AnalysisQuotaExceededError(limit);
      const shared = await countLeftForEveryone(tx, user, date);
      if (shared === 0) throw new GlobalAnalysisQuotaExceededError();

      await tx.aiUsage.upsert({
        where: { userId_date: { userId: user.id, date } },
        create: { userId: user.id, date, count: 1 },
        update: { count: { increment: 1 } },
      });
      return { limit, remaining: Math.min(own, shared) - 1 };
    },
    { maxWait: 10_000, timeout: 10_000 },
  );
}

export async function giveBackAnalysis(userId: string, date: string) {
  await prisma.aiUsage.updateMany({
    where: { userId, date, count: { gt: 0 } },
    data: { count: { decrement: 1 } },
  });
}
