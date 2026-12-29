import {
  NAME_MAX_LENGTH,
  POLICY_VERSION,
  canonicalEmail,
  meetsPasswordRules,
  normalizeEmail,
  type ChangePasswordInput,
  type DeleteAccountInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
} from "@happyfit/shared";
import type { Deps } from "../../deps";
import type { User } from "../../generated/prisma/client";
import type { EmailTokenType } from "../../generated/prisma/enums";
import {
  CommonPasswordError,
  EmailNotVerifiedError,
  GoogleEmailNotVerifiedError,
  InvalidCredentialsError,
  InvalidCurrentPasswordError,
  InvalidTokenError,
  PasswordNotSetError,
  WeakPasswordError,
} from "../../lib/errors";
import {
  alreadyRegisteredEmail,
  passwordChangedEmail,
  passwordResetEmail,
  verificationEmail,
} from "../../lib/email/auth-emails";
import type { GoogleProfile } from "../../lib/google-identity";
import { hashPassword, verifyPassword } from "../../lib/password";
import { prisma } from "../../lib/prisma";
import { consumeRateLimit } from "../../lib/rate-limit";
import { logSecurityEvent } from "../../lib/security-log";
import { generateToken, hashToken } from "../../lib/tokens";
import { createSession, deleteSessionByToken } from "./session.service";

const VERIFICATION_TOKEN_MS = 24 * 60 * 60 * 1000;
const PASSWORD_RESET_TOKEN_MS = 30 * 60 * 1000;
const GOOGLE_PROVIDER = "google";
const UNIQUE_VIOLATION = "P2002";

type RequestOrigin = { ip: string };

const isUniqueViolation = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  (error as { code?: string }).code === UNIQUE_VIOLATION;

const findUserByEmail = (email: string) =>
  prisma.user.findUnique({ where: { emailNormalized: canonicalEmail(email) } });

function nameFromGoogle(name: string | undefined, email: string) {
  const trimmedName = name?.trim();
  return (trimmedName || email.split("@")[0] || "Usuário").slice(0, NAME_MAX_LENGTH);
}

export function createAuthService({
  email: emailService,
  googleIdentity,
  checkCommonPassword,
}: Deps) {
  async function assertPasswordAllowed(password: string, ip: string) {
    if (!meetsPasswordRules(password)) throw new WeakPasswordError();
    const result = await checkCommonPassword(password);
    if (result === "common") {
      logSecurityEvent("password_common", { ip });
      throw new CommonPasswordError();
    }
    if (result === "unavailable") logSecurityEvent("password_common_check_failed", { ip });
  }

  async function createEmailToken(
    userId: string,
    type: EmailTokenType,
    lifetimeMs: number,
    now: Date,
  ) {
    const token = generateToken();
    await prisma.$transaction([
      prisma.emailToken.deleteMany({ where: { userId, type } }),
      prisma.emailToken.create({
        data: {
          tokenHash: hashToken(token),
          userId,
          type,
          expiresAt: new Date(now.getTime() + lifetimeMs),
        },
      }),
    ]);
    return token;
  }

  async function sendVerificationEmail(user: Pick<User, "id" | "name" | "email">, now: Date) {
    const token = await createEmailToken(user.id, "EMAIL_VERIFICATION", VERIFICATION_TOKEN_MS, now);
    await emailService.send(verificationEmail(user.email, user.name, token));
  }

  async function findOrCreateGoogleUser(
    profile: GoogleProfile,
    ip: string,
    now: Date,
  ): Promise<User> {
    const account = { provider: GOOGLE_PROVIDER, providerUserId: profile.providerUserId };

    const linked = await prisma.oAuthAccount.findUnique({
      where: { provider_providerUserId: account },
      include: { user: true },
    });
    if (linked) return linked.user;

    if (!profile.emailVerified) throw new GoogleEmailNotVerifiedError();

    const email = normalizeEmail(profile.email);
    const existingUser = await findUserByEmail(email);

    if (existingUser?.emailVerifiedAt) {
      await prisma.oAuthAccount.create({ data: { ...account, userId: existingUser.id } });
      logSecurityEvent("google_linked", { userId: existingUser.id, ip });
      return existingUser;
    }

    if (existingUser) {
      const [, , , claimedUser] = await prisma.$transaction([
        prisma.session.deleteMany({ where: { userId: existingUser.id } }),
        prisma.emailToken.deleteMany({ where: { userId: existingUser.id } }),
        prisma.consent.deleteMany({ where: { userId: existingUser.id } }),
        prisma.user.update({
          where: { id: existingUser.id },
          data: {
            name: nameFromGoogle(profile.name, email),
            passwordHash: null,
            emailVerifiedAt: now,
            oauthAccounts: { create: account },
          },
        }),
      ]);
      logSecurityEvent("google_unverified_claimed", { userId: existingUser.id, ip });
      return claimedUser;
    }

    const newUser = await prisma.user.create({
      data: {
        name: nameFromGoogle(profile.name, email),
        email,
        emailNormalized: canonicalEmail(email),
        emailVerifiedAt: now,
        oauthAccounts: { create: account },
      },
    });
    logSecurityEvent("register", { userId: newUser.id, ip });
    return newUser;
  }

  return {
    async register(
      { name, email, password }: RegisterInput,
      { ip }: RequestOrigin,
      now = new Date(),
    ) {
      await consumeRateLimit("signUpPasswordPerIp", ip, now);
      await assertPasswordAllowed(password, ip);
      await consumeRateLimit("registerPerIp", ip, now);
      await consumeRateLimit("emailPerAddress", canonicalEmail(email), now);

      const passwordHash = await hashPassword(password);
      const existingUser = await findUserByEmail(email);

      if (existingUser) {
        logSecurityEvent("register_existing_email", { userId: existingUser.id, ip });
        await emailService.send(alreadyRegisteredEmail(existingUser.email, existingUser.name));
        return;
      }

      let user: User;
      try {
        user = await prisma.user.create({
          data: {
            name,
            email,
            emailNormalized: canonicalEmail(email),
            passwordHash,
            consents: {
              create: [
                { type: "TERMS", policyVersion: POLICY_VERSION },
                { type: "AGE18", policyVersion: POLICY_VERSION },
              ],
            },
          },
        });
      } catch (error) {
        if (isUniqueViolation(error)) return;
        throw error;
      }
      logSecurityEvent("register", { userId: user.id, ip });
      await sendVerificationEmail(user, now);
    },

    async verifyEmail(token: string, { ip }: RequestOrigin, now = new Date()) {
      await consumeRateLimit("tokenPerIp", ip, now);

      const emailToken = await prisma.emailToken.findFirst({
        where: {
          tokenHash: hashToken(token),
          type: "EMAIL_VERIFICATION",
          usedAt: null,
          expiresAt: { gt: now },
        },
      });
      if (!emailToken) throw new InvalidTokenError();

      const consumed = await prisma.$transaction(async (tx) => {
        const used = await tx.emailToken.updateMany({
          where: { id: emailToken.id, usedAt: null },
          data: { usedAt: now },
        });
        if (used.count === 0) return false;
        await tx.user.updateMany({
          where: { id: emailToken.userId, emailVerifiedAt: null },
          data: { emailVerifiedAt: now },
        });
        return true;
      });
      if (!consumed) throw new InvalidTokenError();
      logSecurityEvent("email_verified", { userId: emailToken.userId, ip });
    },

    async resendVerification(email: string, { ip }: RequestOrigin, now = new Date()) {
      await consumeRateLimit("emailPerIp", ip, now);
      await consumeRateLimit("emailPerAddress", canonicalEmail(email), now);

      const user = await findUserByEmail(email);
      if (!user || user.emailVerifiedAt || !user.passwordHash) return;

      logSecurityEvent("verification_resent", { userId: user.id, ip });
      await sendVerificationEmail(user, now);
    },

    async login({ email, password }: LoginInput, { ip }: RequestOrigin, now = new Date()) {
      await consumeRateLimit("loginPerIp", ip, now);
      await consumeRateLimit("loginPerAccount", `${ip}|${canonicalEmail(email)}`, now);

      const user = await findUserByEmail(email);
      const passwordMatches = await verifyPassword(user?.passwordHash, password);

      if (!user || !passwordMatches) {
        logSecurityEvent("login_failure", { userId: user?.id, email, ip });
        throw new InvalidCredentialsError();
      }
      if (!user.emailVerifiedAt) {
        logSecurityEvent("login_unverified", { userId: user.id, ip });
        throw new EmailNotVerifiedError();
      }

      const session = await createSession(user.id, now);
      logSecurityEvent("login_success", { userId: user.id, ip });
      return { user, ...session };
    },

    async requestPasswordReset(email: string, { ip }: RequestOrigin, now = new Date()) {
      await consumeRateLimit("emailPerIp", ip, now);
      await consumeRateLimit("emailPerAddress", canonicalEmail(email), now);

      const user = await findUserByEmail(email);
      if (!user) return;

      const token = await createEmailToken(user.id, "PASSWORD_RESET", PASSWORD_RESET_TOKEN_MS, now);
      logSecurityEvent("password_reset_requested", { userId: user.id, ip });
      await emailService.send(passwordResetEmail(user.email, user.name, token));
    },

    async resetPassword(
      { token, password }: ResetPasswordInput,
      { ip }: RequestOrigin,
      now = new Date(),
    ) {
      await consumeRateLimit("tokenPerIp", ip, now);

      const emailToken = await prisma.emailToken.findFirst({
        where: {
          tokenHash: hashToken(token),
          type: "PASSWORD_RESET",
          usedAt: null,
          expiresAt: { gt: now },
        },
      });
      if (!emailToken) throw new InvalidTokenError();

      await assertPasswordAllowed(password, ip);
      const passwordHash = await hashPassword(password);

      const consumed = await prisma.$transaction(async (tx) => {
        const used = await tx.emailToken.updateMany({
          where: { id: emailToken.id, usedAt: null },
          data: { usedAt: now },
        });
        if (used.count === 0) return false;
        await tx.user.update({ where: { id: emailToken.userId }, data: { passwordHash } });
        await tx.session.deleteMany({ where: { userId: emailToken.userId } });
        return true;
      });
      if (!consumed) throw new InvalidTokenError();
      logSecurityEvent("password_reset_completed", { userId: emailToken.userId, ip });
    },

    async loginWithGoogle(idToken: string, { ip }: RequestOrigin, now = new Date()) {
      await consumeRateLimit("loginPerIp", ip, now);

      let profile: GoogleProfile;
      try {
        profile = await googleIdentity.verify(idToken);
      } catch (error) {
        logSecurityEvent("google_login_failure", { ip });
        throw error;
      }

      let user: User;
      try {
        user = await findOrCreateGoogleUser(profile, ip, now);
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        user = await findOrCreateGoogleUser(profile, ip, now);
      }
      const session = await createSession(user.id, now);
      logSecurityEvent("google_login", { userId: user.id, ip });
      return { user, ...session };
    },

    async changePassword(
      { currentPassword, newPassword }: ChangePasswordInput,
      { user, sessionId }: { user: User; sessionId: string },
      { ip }: RequestOrigin,
      now = new Date(),
    ) {
      await consumeRateLimit("passwordCheckPerUser", user.id, now);
      if (!user.passwordHash) throw new PasswordNotSetError();

      if (!(await verifyPassword(user.passwordHash, currentPassword))) {
        logSecurityEvent("password_change_failure", { userId: user.id, ip });
        throw new InvalidCurrentPasswordError();
      }

      await assertPasswordAllowed(newPassword, ip);
      const passwordHash = await hashPassword(newPassword);
      await prisma.$transaction([
        prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
        prisma.session.deleteMany({ where: { userId: user.id, id: { not: sessionId } } }),
      ]);
      logSecurityEvent("password_changed", { userId: user.id, ip });

      try {
        await emailService.send(passwordChangedEmail(user.email, user.name));
      } catch (error) {
        console.error("password_changed_email_failed", (error as Error).name);
      }
    },

    async deleteAccount(
      { password }: DeleteAccountInput,
      user: User,
      { ip }: RequestOrigin,
      now = new Date(),
    ) {
      await consumeRateLimit("passwordCheckPerUser", user.id, now);
      const confirmed =
        !user.passwordHash ||
        (password !== undefined && (await verifyPassword(user.passwordHash, password)));
      if (!confirmed) {
        logSecurityEvent("account_delete_failure", { userId: user.id, ip });
        throw new InvalidCurrentPasswordError();
      }

      await prisma.user.delete({ where: { id: user.id } });
      logSecurityEvent("account_deleted", { userId: user.id, ip });
    },

    async logout(token: string, { ip }: RequestOrigin) {
      await deleteSessionByToken(token);
      logSecurityEvent("logout", { ip });
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
