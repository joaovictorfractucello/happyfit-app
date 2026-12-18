import type { NextFunction, Request, Response } from "express";
import { AppError, NotFoundError, RateLimitedError, STATUS_BY_KIND } from "../lib/errors";

type BodyParserError = { type?: string; status?: number };

function respondWithAppError(error: AppError, response: Response) {
  if (error instanceof RateLimitedError) {
    response.setHeader("Retry-After", String(error.retryAfterSeconds));
  }
  const { code, message, details } = error;
  response
    .status(STATUS_BY_KIND[error.kind])
    .json({ error: details ? { code, message, details } : { code, message } });
}

export function notFoundHandler(_request: Request, _response: Response, next: NextFunction) {
  next(new NotFoundError());
}

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction,
) {
  if (error instanceof AppError) return respondWithAppError(error, response);

  const bodyError = error as BodyParserError;
  if (bodyError.type === "entity.parse.failed" || bodyError.type === "entity.too.large") {
    return response
      .status(400)
      .json({ error: { code: "INVALID_BODY", message: "Corpo da requisição inválido." } });
  }

  const { name, code } = error as { name?: string; code?: string };
  console.error(
    "internal_error",
    name,
    code,
    (error as Error).stack?.split("\n").slice(1).join("\n"),
  );
  response.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Erro interno." } });
}
