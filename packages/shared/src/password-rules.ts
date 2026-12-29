import { PASSWORD_MIN_LENGTH } from "./auth-schemas";

export type PasswordRule = "longEnough" | "hasUppercase" | "hasNumber";

export function checkPasswordRules(password: string): Record<PasswordRule, boolean> {
  return {
    longEnough: password.length >= PASSWORD_MIN_LENGTH,
    hasUppercase: password !== password.toLowerCase(),
    hasNumber: /\d/.test(password),
  };
}

export function meetsPasswordRules(password: string): boolean {
  return Object.values(checkPasswordRules(password)).every(Boolean);
}
