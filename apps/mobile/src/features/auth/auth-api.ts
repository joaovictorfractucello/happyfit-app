import type { LoginInput, RegisterInput } from "@happyfit/shared";
import { api, ApiError, NetworkError } from "../../lib/api-client";

export type SessionResponse = { token: string; expiresAt: string };

export const authApi = {
  login: (input: LoginInput) => api.post<SessionResponse>("/auth/login", input),
  register: (input: RegisterInput) => api.post<{ message: string }>("/auth/register", input),
  resendVerification: (email: string) =>
    api.post<{ message: string }>("/auth/resend-verification", { email }),
  forgotPassword: (email: string) =>
    api.post<{ message: string }>("/auth/forgot-password", { email }),
  logout: () => api.post<void>("/auth/logout"),
};

export function describeError(error: unknown): string {
  if (error instanceof ApiError || error instanceof NetworkError) return error.message;
  return "Algo deu errado. Tente de novo.";
}

const REFUSED_PASSWORD_CODES = new Set(["WEAK_PASSWORD", "COMMON_PASSWORD"]);

export function isNewPasswordRefused(error: unknown): boolean {
  return error instanceof ApiError && REFUSED_PASSWORD_CODES.has(error.code);
}

export function isEmailNotVerified(error: unknown): boolean {
  return error instanceof ApiError && error.code === "EMAIL_NOT_VERIFIED";
}
