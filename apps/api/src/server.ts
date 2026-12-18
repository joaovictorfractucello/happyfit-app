import { env } from "./config/env";
import { createApp } from "./app";
import { AllowlistEmailService } from "./lib/email/allowlist-email-service";
import { GmailEmailService } from "./lib/email/gmail-email-service";
import { GoogleIdTokenVerifier } from "./lib/google-identity";
import { checkPasswordBreach } from "./lib/pwned-passwords";

function createEmailService() {
  const gmail = new GmailEmailService(env.gmail?.user ?? "", env.gmail?.appPassword ?? "");
  return env.nodeEnv === "production"
    ? gmail
    : new AllowlistEmailService(gmail, env.emailDevAllowlist);
}

const app = createApp({
  email: createEmailService(),
  googleIdentity: new GoogleIdTokenVerifier(env.googleClientIds),
  checkPasswordBreach,
});

app.listen(env.port, () => {
  console.info(`HappyFit API em http://localhost:${env.port}`);
});
