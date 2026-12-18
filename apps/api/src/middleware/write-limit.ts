import type { NextFunction, Request, Response } from "express";
import { consumeRateLimit } from "../lib/rate-limit";
import { getAuth } from "./authenticate";

export async function writeLimit(request: Request, _response: Response, next: NextFunction) {
  await consumeRateLimit("writePerUser", getAuth(request).user.id);
  next();
}
