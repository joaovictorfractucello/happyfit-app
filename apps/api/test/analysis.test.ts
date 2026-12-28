import { MAX_DESCRIPTION_LENGTH, MAX_PHOTO_BYTES, POLICY_VERSION } from "@happyfit/shared";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { env } from "../src/config/env";
import type { Role } from "../src/generated/prisma/enums";
import { AiUnavailableError } from "../src/lib/errors";
import { prisma } from "../src/lib/prisma";
import { buildTestApp, createUser, resetDatabase, sampleItem, today } from "./helpers";

const { app, estimator } = buildTestApp();
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const photoOf = (bytes: Buffer) => bytes.toString("base64");

async function createAiUser(email: string, role?: Role) {
  const created = await createUser(email, { role });
  await prisma.consent.create({
    data: { userId: created.user.id, type: "AI", policyVersion: POLICY_VERSION },
  });
  return created;
}

const analyze = (auth: string, body: object = { text: "1 pão francês" }) =>
  request(app).post("/analysis").set("Authorization", auth).send(body);

const setUsage = (userId: string, count: number) =>
  prisma.aiUsage.create({ data: { userId, date: today(), count } });

const usedToday = async (userId: string) =>
  (await prisma.aiUsage.findUnique({ where: { userId_date: { userId, date: today() } } }))?.count;

describe("analysis", () => {
  beforeEach(async () => {
    await resetDatabase();
    estimator.received = [];
    estimator.items = [sampleItem];
    estimator.failure = null;
  });

  it("requires a session, an active account and the AI consent", async () => {
    expect((await request(app).post("/analysis").send({ text: "ovo" })).status).toBe(401);
    expect((await request(app).get("/analysis")).status).toBe(401);

    const withoutAi = await createUser("a@example.com");
    const refused = await analyze(withoutAi.auth);
    expect(refused.status).toBe(403);
    expect(refused.body.error.details.missing).toEqual(["AI"]);

    const blocked = await createAiUser("b@example.com");
    await prisma.user.update({ where: { id: blocked.user.id }, data: { blockedAt: new Date() } });
    expect((await analyze(blocked.auth)).status).toBe(403);
    expect(estimator.received).toEqual([]);
  });

  it("records the AI consent through /me/consents", async () => {
    const user = await createUser("a@example.com");
    const consent = await request(app)
      .post("/me/consents")
      .set("Authorization", user.auth)
      .send({ ai: true });
    expect(consent.body.consents).toContain("AI");
    expect((await analyze(user.auth)).status).toBe(200);
  });

  it("estimates without saving a meal or a day", async () => {
    const user = await createAiUser("a@example.com");
    estimator.items = [{ ...sampleItem, grams: 50.4, kcal: 150.6, fatG: 1.54 }];
    const response = await analyze(user.auth, { photo: photoOf(JPEG), text: "com manteiga" });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      items: [{ ...sampleItem, grams: 50, kcal: 151, fatG: 1.5 }],
      limit: env.aiDailyLimits.user,
      remaining: env.aiDailyLimits.user - 1,
    });
    expect(estimator.received).toEqual([
      { photo: { base64: photoOf(JPEG), mimeType: "image/jpeg" }, text: "com manteiga" },
    ]);
    expect(await prisma.meal.count()).toBe(0);
    expect(await prisma.dailyLog.count()).toBe(0);
  });

  it("accepts a photo above the global body limit and refuses one above its own", async () => {
    const user = await createAiUser("a@example.com");
    const large = Buffer.concat([JPEG, Buffer.alloc(1024 * 1024)]);
    expect((await analyze(user.auth, { photo: photoOf(large) })).status).toBe(200);

    const tooLarge = Buffer.concat([JPEG, Buffer.alloc(MAX_PHOTO_BYTES)]);
    expect((await analyze(user.auth, { photo: photoOf(tooLarge) })).status).toBe(400);
    expect(estimator.received).toHaveLength(1);
  });

  it("refuses files that are not images, long texts and unknown fields", async () => {
    const user = await createAiUser("a@example.com");
    const notAnImage = await analyze(user.auth, { photo: photoOf(Buffer.from("<script>")) });
    expect(notAnImage.status).toBe(400);
    expect(notAnImage.body.error.code).toBe("INVALID_PHOTO");

    const longText = "a".repeat(MAX_DESCRIPTION_LENGTH + 1);
    expect((await analyze(user.auth, { text: longText })).status).toBe(400);
    expect((await analyze(user.auth, { text: "ovo", role: "admin" })).status).toBe(400);
    expect((await analyze(user.auth, {})).status).toBe(400);
    expect(estimator.received).toEqual([]);
    expect(await usedToday(user.user.id)).toBeUndefined();
  });

  it.each(["user", "pro", "admin"] as const)("stops at the daily limit of %s", async (role) => {
    const user = await createAiUser("a@example.com", role);
    const limit = env.aiDailyLimits[role];
    await setUsage(user.user.id, limit - 1);

    const last = await analyze(user.auth);
    expect(last.status).toBe(200);
    expect(last.body.remaining).toBe(0);

    const refused = await analyze(user.auth);
    expect(refused.status).toBe(429);
    expect(refused.body.error.code).toBe("ANALYSIS_QUOTA_EXCEEDED");
    expect(await usedToday(user.user.id)).toBe(limit);
  });

  it("lets only one of two simultaneous requests take the last analysis", async () => {
    const user = await createAiUser("a@example.com");
    await setUsage(user.user.id, env.aiDailyLimits.user - 1);
    const responses = await Promise.all([analyze(user.auth), analyze(user.auth)]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 429]);
    expect(estimator.received).toHaveLength(1);
  });

  it("applies the global ceiling to everyone except the admin", async () => {
    const heavy = await createAiUser("heavy@example.com");
    const user = await createAiUser("user@example.com");
    const admin = await createAiUser("admin@example.com", "admin");
    await setUsage(heavy.user.id, env.aiGlobalDailyLimit);

    const refused = await analyze(user.auth);
    expect(refused.status).toBe(429);
    expect(refused.body.error.code).toBe("GLOBAL_ANALYSIS_QUOTA_EXCEEDED");
    expect((await analyze(admin.auth)).status).toBe(200);
  });

  it("does not count the admin's analyses in the global ceiling", async () => {
    const admin = await createAiUser("admin@example.com", "admin");
    const user = await createAiUser("user@example.com");
    await setUsage(admin.user.id, env.aiGlobalDailyLimit);
    expect((await analyze(user.auth)).status).toBe(200);
  });

  it("keeps each person's quota separate", async () => {
    const owner = await createAiUser("owner@example.com");
    const other = await createAiUser("other@example.com");
    await analyze(owner.auth);

    const limit = env.aiDailyLimits.user;
    const ownerQuota = await request(app).get("/analysis").set("Authorization", owner.auth);
    const otherQuota = await request(app).get("/analysis").set("Authorization", other.auth);
    expect(ownerQuota.body).toEqual({ limit, remaining: limit - 1 });
    expect(otherQuota.body).toEqual({ limit, remaining: limit });
  });

  it("refuses the analysis again after the AI consent is withdrawn", async () => {
    const user = await createAiUser("a@example.com");
    const other = await createAiUser("b@example.com");

    const withdrawn = await request(app)
      .delete("/me/consents/ai")
      .set("Authorization", user.auth)
      .expect(200);

    expect(withdrawn.body.consents.sort()).toEqual(["AGE18", "HEALTH", "TERMS"]);
    expect((await analyze(user.auth)).body.error.details.missing).toEqual(["AI"]);
    expect((await analyze(other.auth)).status).toBe(200);
  });

  it("gives the analysis back when the AI fails", async () => {
    const user = await createAiUser("a@example.com");
    estimator.failure = new AiUnavailableError("timeout");
    const response = await analyze(user.auth);
    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe("AI_UNAVAILABLE");
    expect(await usedToday(user.user.id)).toBe(0);
  });

  it("counts the analysis when there is no food", async () => {
    const user = await createAiUser("a@example.com");
    estimator.items = [];
    const response = await analyze(user.auth, { photo: photoOf(JPEG) });
    expect(response.body.items).toEqual([]);
    expect(await usedToday(user.user.id)).toBe(1);
  });

  it("limits attempts even when failed analyses are given back", async () => {
    const user = await createAiUser("a@example.com");
    estimator.failure = new AiUnavailableError("network");
    for (let attempt = 0; attempt < 10; attempt += 1) await analyze(user.auth);
    const refused = await analyze(user.auth);
    expect(refused.body.error.code).toBe("RATE_LIMITED");
    expect(estimator.received).toHaveLength(10);
  });
});
