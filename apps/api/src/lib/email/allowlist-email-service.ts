import { canonicalEmail } from "@happyfit/shared";
import { logSecurityEvent } from "../security-log";
import type { EmailMessage, EmailService } from "./email-service";

export class AllowlistEmailService implements EmailService {
  private readonly allowed: Set<string>;

  constructor(
    private readonly inner: EmailService,
    allowedAddresses: string[],
  ) {
    this.allowed = new Set(allowedAddresses.map(canonicalEmail));
  }

  async send(message: EmailMessage): Promise<void> {
    if (!this.allowed.has(canonicalEmail(message.to))) {
      logSecurityEvent("email_blocked_by_allowlist", { email: message.to });
      return;
    }
    await this.inner.send(message);
  }
}
