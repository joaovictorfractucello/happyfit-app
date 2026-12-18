import nodemailer, { type Transporter } from "nodemailer";
import type { EmailMessage, EmailService } from "./email-service";

const SENDER_NAME = "HappyFit";

export class GmailEmailService implements EmailService {
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(user: string, appPassword: string) {
    this.transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass: appPassword },
    });
    this.from = `"${SENDER_NAME}" <${user}>`;
  }

  async send({ to, subject, text, html }: EmailMessage): Promise<void> {
    await this.transporter.sendMail({ from: this.from, to, subject, text, html });
  }
}
