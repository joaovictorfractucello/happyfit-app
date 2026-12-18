import type { EmailService } from "./lib/email/email-service";
import type { GoogleIdentityVerifier } from "./lib/google-identity";
import type { PasswordBreachChecker } from "./lib/pwned-passwords";

export type Deps = {
  email: EmailService;
  googleIdentity: GoogleIdentityVerifier;
  checkPasswordBreach: PasswordBreachChecker;
};
