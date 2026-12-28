import { createHash } from "node:crypto";

export type SecurityEvent =
  | "register"
  | "register_existing_email"
  | "email_verified"
  | "verification_resent"
  | "login_success"
  | "login_failure"
  | "login_unverified"
  | "logout"
  | "password_reset_requested"
  | "password_reset_completed"
  | "password_changed"
  | "password_change_failure"
  | "google_login"
  | "google_login_failure"
  | "google_linked"
  | "google_unverified_claimed"
  | "password_breached"
  | "password_breach_check_failed"
  | "rate_limited"
  | "unauthorized"
  | "forbidden"
  | "account_blocked_minor"
  | "email_blocked_by_allowlist"
  | "consent_recorded"
  | "consent_withdrawn"
  | "data_exported"
  | "account_deleted"
  | "account_delete_failure";

type SecurityLogDetails = {
  userId?: string;
  email?: string;
  ip?: string;
  rule?: string;
  reason?: string;
};

export function fingerprint(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 16);
}

export function logSecurityEvent(
  event: SecurityEvent,
  { userId, email, ip, rule, reason }: SecurityLogDetails = {},
) {
  if (process.env.NODE_ENV === "test") return;
  console.info(
    JSON.stringify({
      type: "security",
      event,
      at: new Date().toISOString(),
      userId,
      email: email && fingerprint(email),
      ip: ip && fingerprint(ip),
      rule,
      reason,
    }),
  );
}
