import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { asIp, buildTestApp, createUser, resetDatabase } from "./helpers";

const { app, google } = buildTestApp();

const profile = {
  providerUserId: "google-sub-1",
  email: "ana@gmail.com",
  emailVerified: true,
  name: "Ana Google",
};

const loginWithGoogle = () =>
  asIp(request(app).post("/auth/google").send({ idToken: "token-from-device" }));

describe("login with Google", () => {
  beforeEach(async () => {
    await resetDatabase();
    google.profile = { ...profile };
  });

  it("creates a verified account without password or consents", async () => {
    const response = await loginWithGoogle();
    expect(response.status).toBe(200);
    expect(response.body.user).toMatchObject({
      email: "ana@gmail.com",
      hasPassword: false,
      hasGoogle: true,
      consents: [],
    });
    expect((await prisma.user.findFirstOrThrow()).emailVerifiedAt).not.toBeNull();
  });

  it("returns to the same account on the next login", async () => {
    await loginWithGoogle();
    await loginWithGoogle();
    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.oAuthAccount.count()).toBe(1);
  });

  it("links to an existing verified account, even with gmail dots", async () => {
    await createUser("a.na@gmail.com");
    const response = await loginWithGoogle();
    expect(response.status).toBe(200);
    expect(await prisma.user.count()).toBe(1);
    expect(response.body.user.hasPassword).toBe(true);
    expect(response.body.user.hasGoogle).toBe(true);
  });

  it("takes over an unverified account and wipes its password, sessions and consents", async () => {
    const squatter = await createUser("ana@gmail.com", { verified: false });
    const response = await loginWithGoogle();
    expect(response.status).toBe(200);

    const claimed = await prisma.user.findUniqueOrThrow({ where: { id: squatter.user.id } });
    expect(claimed.passwordHash).toBeNull();
    expect(claimed.emailVerifiedAt).not.toBeNull();
    expect(claimed.name).toBe("Ana Google");
    expect(await prisma.consent.count({ where: { userId: claimed.id } })).toBe(0);
    expect((await request(app).get("/me").set("Authorization", squatter.auth)).status).toBe(401);
  });

  it("refuses a Google e-mail that Google did not verify", async () => {
    google.profile = { ...profile, emailVerified: false };
    const response = await loginWithGoogle();
    expect(response.status).toBe(403);
    expect(await prisma.user.count()).toBe(0);
  });

  it("refuses an invalid token", async () => {
    google.profile = null;
    const response = await loginWithGoogle();
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("INVALID_GOOGLE_TOKEN");
  });

  it("blocks health writes until the new user gives consent", async () => {
    const login = await loginWithGoogle();
    const auth = `Bearer ${login.body.token}`;
    const blocked = await request(app)
      .patch("/me/profile")
      .set("Authorization", auth)
      .send({ weightKg: 70 });
    expect(blocked.status).toBe(403);

    const consent = await request(app)
      .post("/me/consents")
      .set("Authorization", auth)
      .send({ health: true, terms: true, age18: true });
    expect(consent.body.consents.sort()).toEqual(["AGE18", "HEALTH", "TERMS"]);

    const allowed = await request(app)
      .patch("/me/profile")
      .set("Authorization", auth)
      .send({ weightKg: 70 });
    expect(allowed.status).toBe(200);
  });
});
