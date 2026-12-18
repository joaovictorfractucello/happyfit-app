import { generateToken, hashToken } from "../../lib/tokens";
import { prisma } from "../../lib/prisma";

const DAY_MS = 24 * 60 * 60 * 1000;
const SESSION_MS = 30 * DAY_MS;
const RENEW_WHEN_LESS_THAN_MS = 15 * DAY_MS;

export async function createSession(userId: string, now = new Date()) {
  const token = generateToken();
  const expiresAt = new Date(now.getTime() + SESSION_MS);
  await prisma.session.create({ data: { id: hashToken(token), userId, expiresAt } });
  return { token, expiresAt };
}

export async function validateSession(token: string, now = new Date()) {
  const sessionId = hashToken(token);
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true },
  });
  if (!session) return null;

  if (session.expiresAt <= now) {
    await prisma.session.deleteMany({ where: { id: sessionId } });
    return null;
  }

  if (session.expiresAt.getTime() - now.getTime() >= RENEW_WHEN_LESS_THAN_MS) {
    return { user: session.user, sessionId };
  }
  await prisma.session.update({
    where: { id: sessionId },
    data: { expiresAt: new Date(now.getTime() + SESSION_MS) },
  });
  return { user: session.user, sessionId };
}

export async function deleteSessionByToken(token: string) {
  await prisma.session.deleteMany({ where: { id: hashToken(token) } });
}
