import { z } from "zod";
import { canonicalEmail } from "@happyfit/shared";

const PLACEHOLDER_CONTACT = { name: "(nome do responsável)", email: "contato@example.com" };

const splitList = (value: string | undefined) =>
  (value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

const dailyLimit = (fallback: number) => z.coerce.number().int().min(0).default(fallback);

const rawSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_ENV: z.enum(["development", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
  PUBLIC_BASE_URL: z.url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1).optional(),
  TEST_DATABASE_URL: z.string().min(1).optional(),
  GMAIL_USER: z.string().min(1).optional(),
  GMAIL_APP_PASSWORD: z.string().min(1).optional(),
  EMAIL_DEV_ALLOWLIST: z.string().optional(),
  GOOGLE_CLIENT_IDS: z.string().optional(),
  GEMINI_API_KEY: z.string().min(1).optional(),
  AI_LIMIT_USER: dailyLimit(5),
  AI_LIMIT_PRO: dailyLimit(10),
  AI_LIMIT_ADMIN: dailyLimit(20),
  AI_LIMIT_GLOBAL: dailyLimit(400),
  PRIVACY_CONTACT_NAME: z.string().trim().min(1).optional(),
  PRIVACY_CONTACT_EMAIL: z.email().optional(),
  APP_LATEST_VERSION: z.string().min(1).default("0.1.0"),
  APP_MIN_VERSION: z.string().min(1).default("0.1.0"),
});

export type Env = ReturnType<typeof parseEnv>;

export function parseEnv(source: NodeJS.ProcessEnv) {
  const withoutEmpty = Object.fromEntries(
    Object.entries(source).filter(([, value]) => value !== ""),
  );
  const parsed = rawSchema.safeParse(withoutEmpty);
  if (!parsed.success) {
    const names = [...new Set(parsed.error.issues.map((issue) => String(issue.path[0])))];
    throw new Error(`Variáveis de ambiente inválidas: ${names.join(", ")}`);
  }
  const raw = parsed.data;
  const missing: string[] = [];
  const isTest = raw.NODE_ENV === "test";

  const databaseUrl = isTest ? raw.TEST_DATABASE_URL : raw.DATABASE_URL;
  if (!databaseUrl) missing.push(isTest ? "TEST_DATABASE_URL" : "DATABASE_URL");
  if (isTest && databaseUrl && databaseUrl === raw.DATABASE_URL) {
    throw new Error("TEST_DATABASE_URL não pode ser igual a DATABASE_URL");
  }

  const gmail =
    raw.GMAIL_USER && raw.GMAIL_APP_PASSWORD
      ? { user: raw.GMAIL_USER, appPassword: raw.GMAIL_APP_PASSWORD }
      : undefined;
  const emailDevAllowlist = splitList(raw.EMAIL_DEV_ALLOWLIST).map(canonicalEmail);
  if (!isTest && !gmail) missing.push("GMAIL_USER", "GMAIL_APP_PASSWORD");
  if (!isTest && raw.APP_ENV === "development" && emailDevAllowlist.length === 0) {
    missing.push("EMAIL_DEV_ALLOWLIST");
  }

  const privacyContact =
    raw.PRIVACY_CONTACT_NAME && raw.PRIVACY_CONTACT_EMAIL
      ? { name: raw.PRIVACY_CONTACT_NAME, email: raw.PRIVACY_CONTACT_EMAIL }
      : undefined;
  if (raw.APP_ENV === "production" && !privacyContact) {
    missing.push("PRIVACY_CONTACT_NAME", "PRIVACY_CONTACT_EMAIL");
  }

  if (missing.length > 0) {
    throw new Error(`Variáveis de ambiente ausentes: ${missing.join(", ")}`);
  }

  return {
    nodeEnv: raw.NODE_ENV,
    appEnv: raw.APP_ENV,
    port: raw.PORT,
    publicBaseUrl: raw.PUBLIC_BASE_URL.replace(/\/$/, ""),
    databaseUrl: databaseUrl as string,
    gmail,
    emailDevAllowlist,
    googleClientIds: splitList(raw.GOOGLE_CLIENT_IDS),
    geminiApiKey: raw.GEMINI_API_KEY,
    aiDailyLimits: { user: raw.AI_LIMIT_USER, pro: raw.AI_LIMIT_PRO, admin: raw.AI_LIMIT_ADMIN },
    aiGlobalDailyLimit: raw.AI_LIMIT_GLOBAL,
    privacyContact: privacyContact ?? PLACEHOLDER_CONTACT,
    appLatestVersion: raw.APP_LATEST_VERSION,
    appMinVersion: raw.APP_MIN_VERSION,
  };
}

export const env = parseEnv(process.env);
