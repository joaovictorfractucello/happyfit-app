import { RateLimitedError } from "./errors";
import { prisma } from "./prisma";
import { fingerprint, logSecurityEvent } from "./security-log";

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

export const rateLimitRules = {
  loginPerAccount: { limit: 5, windowMs: 15 * MINUTE_MS },
  loginPerIp: { limit: 30, windowMs: 15 * MINUTE_MS },
  signUpPasswordPerIp: { limit: 20, windowMs: 15 * MINUTE_MS },
  registerPerIp: { limit: 5, windowMs: HOUR_MS },
  emailPerAddress: { limit: 3, windowMs: HOUR_MS },
  emailPerIp: { limit: 10, windowMs: HOUR_MS },
  tokenPerIp: { limit: 10, windowMs: 15 * MINUTE_MS },
  passwordCheckPerUser: { limit: 5, windowMs: 15 * MINUTE_MS },
  exportPerUser: { limit: 5, windowMs: 15 * MINUTE_MS },
  analysisPerUser: { limit: 10, windowMs: 15 * MINUTE_MS },
  writePerUser: { limit: 60, windowMs: 15 * MINUTE_MS },
} as const;

export type RateLimitRule = keyof typeof rateLimitRules;

const CLEANUP_PROBABILITY = 0.01;

export async function consumeRateLimit(rule: RateLimitRule, identifier: string, now = new Date()) {
  const { limit, windowMs } = rateLimitRules[rule];
  const key = `${rule}:${fingerprint(identifier)}`;
  const resetAt = new Date(now.getTime() + windowMs);

  const [window] = await prisma.$queryRaw<{ count: number; resetAt: Date }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN ${resetAt} ELSE "RateLimit"."resetAt" END
    RETURNING "count", "resetAt"`;

  if (Math.random() < CLEANUP_PROBABILITY) {
    await prisma.rateLimit.deleteMany({ where: { resetAt: { lte: now } } });
  }

  if (window && window.count > limit) {
    logSecurityEvent("rate_limited", { rule });
    const retryAfterMs = new Date(window.resetAt).getTime() - now.getTime();
    throw new RateLimitedError(Math.max(1, Math.ceil(retryAfterMs / 1000)));
  }
}
