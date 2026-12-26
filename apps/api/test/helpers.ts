import { POLICY_VERSION, todayInReferenceZone, type MealItemInput } from "@happyfit/shared";
import request from "supertest";
import { createApp } from "../src/app";
import type { Deps } from "../src/deps";
import { createSession } from "../src/features/auth/session.service";
import type { EmailMessage, EmailService } from "../src/lib/email/email-service";
import type { Role } from "../src/generated/prisma/enums";
import { InvalidGoogleTokenError } from "../src/lib/errors";
import type { GoogleIdentityVerifier, GoogleProfile } from "../src/lib/google-identity";
import type { MealDescription, MealEstimator } from "../src/lib/meal-estimator";
import { hashPassword } from "../src/lib/password";
import { prisma } from "../src/lib/prisma";
import type { PasswordBreachChecker } from "../src/lib/pwned-passwords";
import { canonicalEmail } from "@happyfit/shared";

export const TEST_PASSWORD = "correct horse battery staple";
export const BREACHED_PASSWORD = "breached-password-123";
export const today = () => todayInReferenceZone();

export class FakeEmailService implements EmailService {
  outbox: EmailMessage[] = [];

  async send(message: EmailMessage) {
    this.outbox.push(message);
  }

  lastTo(address: string) {
    return [...this.outbox].reverse().find((message) => message.to === address);
  }

  tokenFor(address: string) {
    const match = /token=([A-Za-z0-9_-]{43})/.exec(this.lastTo(address)?.text ?? "");
    if (!match?.[1]) throw new Error("no token in email");
    return match[1];
  }
}

export class FakeGoogleIdentity implements GoogleIdentityVerifier {
  profile: GoogleProfile | null = null;

  async verify(): Promise<GoogleProfile> {
    if (!this.profile) throw new InvalidGoogleTokenError();
    return this.profile;
  }
}

export class FakeMealEstimator implements MealEstimator {
  received: MealDescription[] = [];
  items: MealItemInput[] = [sampleItem];
  failure: Error | null = null;

  async estimate(meal: MealDescription) {
    this.received.push(meal);
    if (this.failure) throw this.failure;
    return this.items;
  }
}

const fakeBreachChecker: PasswordBreachChecker = async (password) =>
  password === BREACHED_PASSWORD ? "breached" : "safe";

export function buildTestApp() {
  const email = new FakeEmailService();
  const google = new FakeGoogleIdentity();
  const estimator = new FakeMealEstimator();
  const deps: Deps = {
    email,
    googleIdentity: google,
    mealEstimator: estimator,
    checkPasswordBreach: fakeBreachChecker,
  };
  return { app: createApp(deps), email, google, estimator };
}

export async function resetDatabase() {
  if (process.env.NODE_ENV !== "test") throw new Error("resetDatabase only runs in tests");
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "User", "RateLimit" RESTART IDENTITY CASCADE');
}

export async function createUser(
  email: string,
  options: { verified?: boolean; consents?: boolean; password?: string | null; role?: Role } = {},
) {
  const { verified = true, consents = true, password = TEST_PASSWORD, role } = options;
  const user = await prisma.user.create({
    data: {
      name: "Pessoa Teste",
      role,
      email,
      emailNormalized: canonicalEmail(email),
      passwordHash: password ? await hashPassword(password) : null,
      emailVerifiedAt: verified ? new Date() : null,
      consents: consents
        ? {
            create: (["HEALTH", "TERMS", "AGE18"] as const).map((type) => ({
              type,
              policyVersion: POLICY_VERSION,
            })),
          }
        : undefined,
    },
  });
  const { token } = await createSession(user.id);
  return { user, token, auth: `Bearer ${token}` };
}

export const asIp = (test: request.Test, ip = "10.0.0.1") => test.set("X-Real-IP", ip);

export const sampleItem = {
  name: "Pão francês",
  grams: 50,
  kcal: 150,
  proteinG: 4,
  carbsG: 29,
  fatG: 1.5,
};
