import { addDays } from "@happyfit/shared";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { buildTestApp, createUser, resetDatabase, today } from "./helpers";

const { app } = buildTestApp();

const list = (auth: string) => request(app).get("/body").set("Authorization", auth);

const save = (auth: string, body: object, date = today()) =>
  request(app).put(`/body/${date}`).set("Authorization", auth).send(body);

describe("body measures", () => {
  beforeEach(resetDatabase);

  it("saves one measure per day, replaces it and lists by date", async () => {
    const { auth } = await createUser("a@example.com");
    await save(auth, { weightKg: 74.2, waistCm: 84 }).expect(200);
    await save(auth, { weightKg: 75, waistCm: null }, addDays(today(), -7)).expect(200);

    const replaced = await save(auth, { weightKg: 74, waistCm: null });

    expect(replaced.body).toEqual({ date: today(), weightKg: 74, waistCm: null });
    expect((await list(auth)).body).toEqual([
      { date: addDays(today(), -7), weightKg: 75, waistCm: null },
      { date: today(), weightKg: 74, waistCm: null },
    ]);
  });

  it("never shows or changes the measures of another person", async () => {
    const owner = await createUser("owner@example.com");
    const intruder = await createUser("intruder@example.com");
    await save(owner.auth, { weightKg: 74.2, waistCm: 84 }).expect(200);

    expect((await list(intruder.auth)).body).toEqual([]);
    await save(intruder.auth, { weightKg: 90, waistCm: null }).expect(200);

    expect((await list(owner.auth)).body).toEqual([{ date: today(), weightKg: 74.2, waistCm: 84 }]);
  });

  it.each([
    { weightKg: 24, waistCm: null },
    { weightKg: null, waistCm: 251 },
    { weightKg: null, waistCm: null },
    { weightKg: 74 },
    { weightKg: 74, waistCm: null, userId: "x" },
  ])("refuses %o", async (body) => {
    const { auth } = await createUser("a@example.com");
    await save(auth, body).expect(400);
    expect(await prisma.bodyMeasure.count()).toBe(0);
  });

  it("refuses impossible dates and dates outside the window", async () => {
    const { auth } = await createUser("a@example.com");
    const measure = { weightKg: 74, waistCm: null };
    await save(auth, measure, "2026-02-30").expect(400);
    await save(auth, measure, addDays(today(), -8)).expect(400);
    await save(auth, measure, addDays(today(), 2)).expect(400);
    expect(await prisma.bodyMeasure.count()).toBe(0);
  });

  it("asks for a session, the consents and an active account", async () => {
    await request(app).get("/body").expect(401);
    await request(app).put(`/body/${today()}`).send({ weightKg: 74, waistCm: null }).expect(401);

    const newcomer = await createUser("new@example.com", { consents: false });
    await save(newcomer.auth, { weightKg: 74, waistCm: null }).expect(403);

    const blocked = await createUser("blocked@example.com");
    await prisma.user.update({ where: { id: blocked.user.id }, data: { blockedAt: new Date() } });
    await list(blocked.auth).expect(403);
  });
});
