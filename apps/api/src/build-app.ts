import { env } from "./config/env";
import { createApp } from "./app";
import { AllowlistEmailService } from "./lib/email/allowlist-email-service";
import { GmailEmailService } from "./lib/email/gmail-email-service";
import { GoogleIdTokenVerifier } from "./lib/google-identity";
import { GeminiMealEstimator } from "./lib/meal-estimator";
import { checkPasswordBreach } from "./lib/pwned-passwords";

function createEmailService() {
  const gmail = new GmailEmailService(env.gmail?.user ?? "", env.gmail?.appPassword ?? "");
  return env.appEnv === "production"
    ? gmail
    : new AllowlistEmailService(gmail, env.emailDevAllowlist);
}

export function buildApp() {
  return createApp({
    email: createEmailService(),
    googleIdentity: new GoogleIdTokenVerifier(env.googleClientIds),
    mealEstimator: new GeminiMealEstimator(env.geminiApiKey),
    checkPasswordBreach,
  });
}
