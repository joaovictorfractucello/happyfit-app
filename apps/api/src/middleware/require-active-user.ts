import type { NextFunction, Request, Response } from "express";
import { AccountBlockedError } from "../lib/errors";
import { getClientIp } from "../lib/client-ip";
import { logSecurityEvent } from "../lib/security-log";
import { getAuth } from "./authenticate";

export function requireActiveUser(request: Request, _response: Response, next: NextFunction) {
  const { user } = getAuth(request);
  if (user.blockedAt) {
    logSecurityEvent("forbidden", { userId: user.id, ip: getClientIp(request), reason: "blocked" });
    throw new AccountBlockedError();
  }
  next();
}
