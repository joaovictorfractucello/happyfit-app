import { describe, expect, it } from "vitest";
import { parseEnv } from "../src/config/env";

const deployed = {
  NODE_ENV: "production",
  DATABASE_URL: "postgres://example",
  GMAIL_USER: "app@example.com",
  GMAIL_APP_PASSWORD: "example",
} as const;

const contact = {
  PRIVACY_CONTACT_NAME: "Pessoa Exemplo",
  PRIVACY_CONTACT_EMAIL: "privacy@example.com",
};

describe("parseEnv", () => {
  it("treats a deploy as development unless APP_ENV says production", () => {
    expect(() => parseEnv(deployed)).toThrow("EMAIL_DEV_ALLOWLIST");
    expect(parseEnv({ ...deployed, EMAIL_DEV_ALLOWLIST: "owner@example.com" }).appEnv).toBe(
      "development",
    );
  });

  it("drops the allowlist requirement only in production", () => {
    expect(parseEnv({ ...deployed, ...contact, APP_ENV: "production" }).appEnv).toBe("production");
  });

  it("refuses production without the contact shown in the privacy policy", () => {
    expect(() => parseEnv({ ...deployed, APP_ENV: "production" })).toThrow("PRIVACY_CONTACT_EMAIL");
  });
});
