import type { NextFunction, Request, Response } from "express";
import { consumeRateLimit } from "../lib/rate-limit";
import { getAuth } from "./authenticate";

export async function analysisLimit(request: Request, _response: Response, next: NextFunction) {
  await consumeRateLimit("analysisPerUser", getAuth(request).user.id);
  next();
}
