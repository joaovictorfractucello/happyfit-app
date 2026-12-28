import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const NAME_MAX_LENGTH = 80;
const EMAIL_MAX_LENGTH = 254;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const GMAIL_DOMAINS = new Set(["gmail.com", "googlemail.com"]);

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export function canonicalEmail(email: string): string {
  const [localPart = "", domain = ""] = normalizeEmail(email).split("@");
  if (!GMAIL_DOMAINS.has(domain)) return `${localPart}@${domain}`;
  const withoutTag = localPart.split("+")[0] ?? "";
  return `${withoutTag.replaceAll(".", "")}@gmail.com`;
}

export const emailField = z
  .string()
  .trim()
  .max(EMAIL_MAX_LENGTH)
  .pipe(z.email())
  .transform(normalizeEmail);

export const newPasswordField = z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH);

const currentPasswordField = z.string().min(1).max(PASSWORD_MAX_LENGTH);
const nameField = z.string().trim().min(2).max(NAME_MAX_LENGTH);
export const tokenField = z.string().regex(TOKEN_PATTERN);

export const registerSchema = z.strictObject({
  name: nameField,
  email: emailField,
  password: newPasswordField,
  age18: z.literal(true),
  terms: z.literal(true),
});

export const loginSchema = z.strictObject({
  email: emailField,
  password: currentPasswordField,
});

export const emailOnlySchema = z.strictObject({ email: emailField });

export const tokenSchema = z.strictObject({ token: tokenField });

export const resetPasswordSchema = z.strictObject({
  token: tokenField,
  password: newPasswordField,
});

export const changePasswordSchema = z.strictObject({
  currentPassword: currentPasswordField,
  newPassword: newPasswordField,
});

export const deleteAccountSchema = z.strictObject({ password: currentPasswordField.optional() });

export const googleLoginSchema = z.strictObject({ idToken: z.string().min(1).max(4096) });

export const updateNameSchema = z.strictObject({ name: nameField });

export type RegisterInput = z.infer<typeof registerSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
