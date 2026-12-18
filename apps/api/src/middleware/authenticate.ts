import type { NextFunction, Request, Response } from "express";
import type { User } from "../generated/prisma/client";
import { validateSession } from "../features/auth/session.service";
import { getClientIp } from "../lib/client-ip";
import { UnauthorizedError } from "../lib/errors";
import { logSecurityEvent } from "../lib/security-log";

export type AuthContext = { user: User; sessionId: string; token: string };

declare module "express-serve-static-core" {
  interface Request {
    auth?: AuthContext;
  }
}

const BEARER_PATTERN = /^Bearer ([A-Za-z0-9_-]{43})$/;

export function bearerToken(request: Request): string | null {
  return BEARER_PATTERN.exec(request.headers.authorization ?? "")?.[1] ?? null;
}

export async function authenticate(request: Request, _response: Response, next: NextFunction) {
  const token = bearerToken(request);
  const session = token ? await validateSession(token) : null;
  if (!token || !session) {
    logSecurityEvent("unauthorized", { ip: getClientIp(request) });
    throw new UnauthorizedError();
  }
  request.auth = { user: session.user, sessionId: session.sessionId, token };
  next();
}

export function getAuth(request: Request): AuthContext {
  if (!request.auth) throw new UnauthorizedError();
  return request.auth;
}
