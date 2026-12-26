import type { ConsentType } from "../generated/prisma/enums";
import type { NextFunction, Request, Response } from "express";
import { ConsentRequiredError } from "../lib/errors";
import { getClientIp } from "../lib/client-ip";
import { prisma } from "../lib/prisma";
import { logSecurityEvent } from "../lib/security-log";
import { getAuth } from "./authenticate";

const DIARY_CONSENTS: ConsentType[] = ["HEALTH", "TERMS", "AGE18"];

function createConsentGuard(required: ConsentType[]) {
  return async (request: Request, _response: Response, next: NextFunction) => {
    const { user } = getAuth(request);
    const given = await prisma.consent.findMany({
      where: { userId: user.id },
      select: { type: true },
    });
    const givenTypes = new Set(given.map((consent) => consent.type));
    const missing = required.filter((type) => !givenTypes.has(type));
    if (missing.length > 0) {
      logSecurityEvent("forbidden", {
        userId: user.id,
        ip: getClientIp(request),
        reason: "consent_required",
      });
      throw new ConsentRequiredError(missing);
    }
    next();
  };
}

export const requireConsents = createConsentGuard(DIARY_CONSENTS);
export const requireAnalysisConsents = createConsentGuard([...DIARY_CONSENTS, "AI"]);
