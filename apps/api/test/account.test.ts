import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import {
  buildTestApp,
  createUser,
  resetDatabase,
  sampleItem,
  TEST_PASSWORD,
  today,
} from "./helpers";

const { app } = buildTestApp();

async function createUserWithDiary(email: string) {
  const user = await createUser(email);
  await request(app)
    .post("/meals")
    .set("Authorization", user.auth)
    .send({ date: today(), source: "manual", items: [sampleItem] })
    .expect(201);
  await request(app)
    .patch(`/days/${today()}`)
    .set("Authorization", user.auth)
    .send({ waterMl: 500 })
    .expect(200);
  await request(app)
    .put(`/body/${today()}`)
    .set("Authorization", user.auth)
    .send({ weightKg: 74.2, waistCm: 84 })
    .expect(200);
  return user;
}

const exportData = (auth: string) => request(app).get("/me/export").set("Authorization", auth);

const deleteAccount = (auth: string, body: object = { password: TEST_PASSWORD }) =>
  request(app).delete("/me").set("Authorization", auth).send(body);

async function countRowsOf(userId: string) {
  const counts = await Promise.all([
    prisma.user.count({ where: { id: userId } }),
    prisma.session.count({ where: { userId } }),
    prisma.consent.count({ where: { userId } }),
    prisma.dailyLog.count({ where: { userId } }),
    prisma.bodyMeasure.count({ where: { userId } }),
    prisma.meal.count({ where: { userId } }),
    prisma.mealItem.count({ where: { meal: { userId } } }),
  ]);
  return counts.reduce((total, count) => total + count, 0);
}

describe("account data", () => {
  beforeEach(resetDatabase);

  it("exports only the own data, without secrets or internal fields", async () => {
    const user = await createUserWithDiary("a@example.com");
    await createUserWithDiary("b@example.com");

    const response = await exportData(user.auth);

    expect(response.status).toBe(200);
    expect(response.body.email).toBe("a@example.com");
    expect(response.body.meals).toHaveLength(1);
    expect(response.body.meals[0].items[0].name).toBe(sampleItem.name);
    expect(response.body.dailyLogs).toHaveLength(1);
    expect(response.body.bodyMeasures).toHaveLength(1);
    expect(response.body.bodyMeasures[0].weightKg).toBe(74.2);
    expect(response.body.consents).toHaveLength(3);
    const text = JSON.stringify(response.body);
    for (const secret of ["passwordHash", "tokenHash", "sessions", "role", "userId", "b@example"]) {
      expect(text).not.toContain(secret);
    }
  });

  it("asks for a session to export or delete", async () => {
    await request(app).get("/me/export").expect(401);
    await request(app).delete("/me").send({ password: TEST_PASSWORD }).expect(401);
  });

  it("deletes everything of the account and nothing of the others", async () => {
    const user = await createUserWithDiary("a@example.com");
    const other = await createUserWithDiary("b@example.com");
    const otherRows = await countRowsOf(other.user.id);

    await deleteAccount(user.auth).expect(204);

    expect(await countRowsOf(user.user.id)).toBe(0);
    expect(await countRowsOf(other.user.id)).toBe(otherRows);
    await request(app).get("/me").set("Authorization", user.auth).expect(401);
  });

  it.each([{}, { password: "wrong password here" }])("keeps the account on %o", async (body) => {
    const user = await createUser("a@example.com");

    const response = await deleteAccount(user.auth, body);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_CURRENT_PASSWORD");
    expect(await prisma.user.count()).toBe(1);
  });

  it("refuses extra fields", async () => {
    const user = await createUser("a@example.com");
    await deleteAccount(user.auth, { password: TEST_PASSWORD, userId: "x" }).expect(400);
    expect(await prisma.user.count()).toBe(1);
  });

  it("stops password guessing", async () => {
    const user = await createUser("a@example.com");
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await deleteAccount(user.auth, { password: "wrong password here" }).expect(400);
    }
    await deleteAccount(user.auth).expect(429);
    expect(await prisma.user.count()).toBe(1);
  });

  it("lets an account without password delete itself", async () => {
    const user = await createUser("a@example.com", { password: null });
    await deleteAccount(user.auth, {}).expect(204);
    expect(await prisma.user.count()).toBe(0);
  });

  it("lets a blocked account export and delete", async () => {
    const user = await createUser("a@example.com");
    await prisma.user.update({ where: { id: user.user.id }, data: { blockedAt: new Date() } });

    await exportData(user.auth).expect(200);
    await deleteAccount(user.auth).expect(204);
  });
});
