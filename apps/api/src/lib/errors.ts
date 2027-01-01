export type ErrorKind =
  "VALIDATION" | "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "RATE_LIMITED" | "UNAVAILABLE";

export const STATUS_BY_KIND: Record<ErrorKind, number> = {
  VALIDATION: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  UNAVAILABLE: 503,
};

export class AppError extends Error {
  constructor(
    readonly kind: ErrorKind,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(details?: unknown) {
    super("VALIDATION", "VALIDATION_ERROR", "Dados inválidos.", details);
  }
}

export class UnauthorizedError extends AppError {
  constructor() {
    super("UNAUTHORIZED", "UNAUTHORIZED", "Faça login para continuar.");
  }
}

export class InvalidCredentialsError extends AppError {
  constructor() {
    super("UNAUTHORIZED", "INVALID_CREDENTIALS", "E-mail ou senha incorretos.");
  }
}

export class InvalidGoogleTokenError extends AppError {
  constructor() {
    super("UNAUTHORIZED", "INVALID_GOOGLE_TOKEN", "Não foi possível entrar com o Google.");
  }
}

export class EmailNotVerifiedError extends AppError {
  constructor() {
    super("FORBIDDEN", "EMAIL_NOT_VERIFIED", "Confirme seu e-mail para entrar.");
  }
}

export class GoogleEmailNotVerifiedError extends AppError {
  constructor() {
    super("FORBIDDEN", "GOOGLE_EMAIL_NOT_VERIFIED", "O e-mail do Google não está verificado.");
  }
}

export class AccountBlockedError extends AppError {
  constructor() {
    super("FORBIDDEN", "ACCOUNT_BLOCKED", "Esta conta está bloqueada.");
  }
}

export class ConsentRequiredError extends AppError {
  constructor(missing: string[]) {
    super("FORBIDDEN", "CONSENT_REQUIRED", "Faltam consentimentos para continuar.", { missing });
  }
}

export class NotFoundError extends AppError {
  constructor() {
    super("NOT_FOUND", "NOT_FOUND", "Não encontrado.");
  }
}

export class InvalidTokenError extends AppError {
  constructor() {
    super("VALIDATION", "INVALID_TOKEN", "Link inválido ou expirado.");
  }
}

export class WeakPasswordError extends AppError {
  constructor() {
    super(
      "VALIDATION",
      "WEAK_PASSWORD",
      "Use pelo menos 8 caracteres, com uma letra maiúscula e um número.",
    );
  }
}

export class CommonPasswordError extends AppError {
  constructor() {
    super(
      "VALIDATION",
      "COMMON_PASSWORD",
      "Essa senha é muito comum e fácil de adivinhar. Tente juntar duas palavras e um número.",
    );
  }
}

export class InvalidCurrentPasswordError extends AppError {
  constructor() {
    super("VALIDATION", "INVALID_CURRENT_PASSWORD", "A senha atual está incorreta.");
  }
}

export class PasswordNotSetError extends AppError {
  constructor() {
    super("VALIDATION", "PASSWORD_NOT_SET", "Esta conta entra só com o Google.");
  }
}

export class DateOutOfWindowError extends AppError {
  constructor() {
    super("VALIDATION", "DATE_OUT_OF_WINDOW", "Só dá para anotar de 7 dias atrás até hoje.");
  }
}

export class FutureWakeTimeError extends AppError {
  constructor() {
    super("VALIDATION", "FUTURE_WAKE_TIME", "Esse horário de acordar ainda não chegou.");
  }
}

export class RateLimitedError extends AppError {
  constructor(readonly retryAfterSeconds: number) {
    super("RATE_LIMITED", "RATE_LIMITED", "Muitas tentativas. Aguarde um pouco e tente de novo.");
  }
}

export class InvalidPhotoError extends AppError {
  constructor() {
    super("VALIDATION", "INVALID_PHOTO", "Não consegui ler essa foto. Tente outra.");
  }
}

export class AnalysisQuotaExceededError extends AppError {
  constructor(limit: number) {
    super(
      "RATE_LIMITED",
      "ANALYSIS_QUOTA_EXCEEDED",
      `Suas ${limit} análises de hoje acabaram. Elas voltam à meia-noite.`,
    );
  }
}

export class GlobalAnalysisQuotaExceededError extends AppError {
  constructor() {
    super(
      "RATE_LIMITED",
      "GLOBAL_ANALYSIS_QUOTA_EXCEEDED",
      "A IA chegou ao limite de hoje para todo mundo. Ela volta à meia-noite.",
    );
  }
}

export type AiFailureReason =
  "not_configured" | "timeout" | "network" | "rejected" | "invalid_response";

export class AiUnavailableError extends AppError {
  constructor(
    readonly reason: AiFailureReason,
    readonly providerStatus?: number,
  ) {
    super(
      "UNAVAILABLE",
      "AI_UNAVAILABLE",
      "A análise não funcionou agora. Tente de novo ou digite os valores.",
    );
  }
}
