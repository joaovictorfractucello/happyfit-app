import { addDays } from "@happyfit/shared";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { buildTestApp, createUser, resetDatabase, sampleItem, today } from "./helpers";

const { app } = buildTestApp();

describe("diary", () => {
  beforeEach(resetDatabase);

  it("requires a session", async () => {
    expect((await request(app).get(`/days/${today()}`)).status).toBe(401);
    expect((await request(app).post("/meals").send({})).status).toBe(401);
  });

  it("rejects malformed tokens", async () => {
    const response = await request(app).get("/levels").set("Authorization", "Bearer abc");
    expect(response.status).toBe(401);
  });

  it("writes nothing without health consent", async () => {
    const user = await createUser("a@example.com", { consents: false });
    const meal = await request(app)
      .post("/meals")
      .set("Authorization", user.auth)
      .send({ date: today(), items: [sampleItem] });
    expect(meal.status).toBe(403);
    expect(meal.body.error.code).toBe("CONSENT_REQUIRED");

    const day = await request(app)
      .patch(`/days/${today()}`)
      .set("Authorization", user.auth)
      .send({ waterMl: 250 });
    expect(day.status).toBe(403);
  });

  it("saves water, creatine and sleep and returns them again", async () => {
    const user = await createUser("a@example.com");
    const patch = await request(app)
      .patch(`/days/${today()}`)
      .set("Authorization", user.auth)
      .send({ waterMl: 750, creatine: true, sleepHours: 7.5 });
    expect(patch.status).toBe(200);

    const day = await request(app).get(`/days/${today()}`).set("Authorization", user.auth);
    expect(day.body).toMatchObject({ waterMl: 750, creatine: true, sleepHours: 7.5 });
  });

  it("computes the hours slept from the bed and wake times", async () => {
    const user = await createUser("a@example.com");
    const send = (body: object) =>
      request(app)
        .patch(`/days/${addDays(today(), -1)}`)
        .set("Authorization", user.auth)
        .send(body);

    const night = await send({ bedMinutes: 23 * 60, wakeMinutes: 6 * 60 + 30 });
    expect(night.body).toMatchObject({ sleepHours: 7.5, bedMinutes: 1380, wakeMinutes: 390 });
    expect(night.body.xp.sleep).toBe(20);

    const typed = await send({ sleepHours: 6 });
    expect(typed.body).toMatchObject({ sleepHours: 6, bedMinutes: null, wakeMinutes: null });
  });

  it("rejects a wake time that has not arrived", async () => {
    const user = await createUser("a@example.com");
    const tomorrow = addDays(today(), 1);
    const response = await request(app)
      .patch(`/days/${tomorrow}`)
      .set("Authorization", user.auth)
      .send({ bedMinutes: 23 * 60, wakeMinutes: 23 * 60 - 1 });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("FUTURE_WAKE_TIME");
  });

  it("keeps the sleep goal within 6 to 9 hours and applies it to the day", async () => {
    const user = await createUser("a@example.com");
    const setGoal = (sleepGoalHours: number) =>
      request(app).patch("/me/profile").set("Authorization", user.auth).send({ sleepGoalHours });

    expect((await setGoal(5)).status).toBe(400);
    expect((await setGoal(10)).status).toBe(400);
    expect((await setGoal(6)).body.goals.sleepGoalHours).toBe(6);

    const day = await request(app)
      .patch(`/days/${addDays(today(), -1)}`)
      .set("Authorization", user.auth)
      .send({ bedMinutes: 0, wakeMinutes: 6 * 60 });
    expect(day.body.goals.sleepGoalHours).toBe(6);
    expect(day.body.xp.sleep).toBe(20);
  });

  it("rejects incomplete or contradictory sleep times", async () => {
    const user = await createUser("a@example.com");
    const send = (body: object) =>
      request(app).patch(`/days/${today()}`).set("Authorization", user.auth).send(body);

    expect((await send({ bedMinutes: 1380 })).status).toBe(400);
    expect((await send({ bedMinutes: 420, wakeMinutes: 420 })).status).toBe(400);
    expect((await send({ bedMinutes: 1440, wakeMinutes: 420 })).status).toBe(400);
    expect((await send({ bedMinutes: 1380, wakeMinutes: 420, sleepHours: 12 })).status).toBe(400);
  });

  it("sums meals and awards XP from the day's goals", async () => {
    const user = await createUser("a@example.com");
    await request(app)
      .post("/meals")
      .set("Authorization", user.auth)
      .send({
        date: today(),
        items: [{ ...sampleItem, kcal: 2000, proteinG: 100 }],
      });
    const day = await request(app)
      .patch(`/days/${today()}`)
      .set("Authorization", user.auth)
      .send({ sleepHours: 8, waterMl: 2000 });

    expect(day.body.totals.kcal).toBe(2000);
    expect(day.body.xp).toEqual({ food: 40, sleep: 20, water: 20, total: 80 });

    const levels = await request(app).get("/levels").set("Authorization", user.auth);
    expect(levels.body).toMatchObject({ totalXp: 80, level: 2, stage: { id: "filhote" } });
  });

  it("removes the XP when a goal is undone", async () => {
    const user = await createUser("a@example.com");
    await request(app)
      .patch(`/days/${today()}`)
      .set("Authorization", user.auth)
      .send({ waterMl: 2000 });
    await request(app)
      .patch(`/days/${today()}`)
      .set("Authorization", user.auth)
      .send({ waterMl: 1750 });
    const levels = await request(app).get("/levels").set("Authorization", user.auth);
    expect(levels.body.totalXp).toBe(0);
  });

  it("accepts 7 days back and rejects older or too far ahead", async () => {
    const user = await createUser("a@example.com");
    const write = (date: string) =>
      request(app).patch(`/days/${date}`).set("Authorization", user.auth).send({ waterMl: 250 });

    expect((await write(addDays(today(), -7))).status).toBe(200);
    expect((await write(addDays(today(), -8))).status).toBe(400);
    expect((await write(addDays(today(), 1))).status).toBe(200);
    expect((await write(addDays(today(), 2))).status).toBe(400);

    const oldMeal = await request(app)
      .post("/meals")
      .set("Authorization", user.auth)
      .send({ date: addDays(today(), -8), items: [sampleItem] });
    expect(oldMeal.status).toBe(400);
  });

  it("can read days older than the edit window", async () => {
    const user = await createUser("a@example.com");
    const response = await request(app)
      .get(`/days/${addDays(today(), -30)}`)
      .set("Authorization", user.auth);
    expect(response.status).toBe(200);
  });

  it("lists only the days with something recorded, inside the period", async () => {
    const user = await createUser("a@example.com");
    const write = (daysAgo: number, body: object) =>
      request(app)
        .patch(`/days/${addDays(today(), -daysAgo)}`)
        .set("Authorization", user.auth)
        .send(body);
    const [yesterday, threeDaysAgo] = [addDays(today(), -1), addDays(today(), -3)];
    await request(app)
      .post("/meals")
      .set("Authorization", user.auth)
      .send({ date: yesterday, items: [{ ...sampleItem, kcal: 1800 }] });
    await write(2, { waterMl: 0 });
    await write(3, { waterMl: 500 });
    await write(7, { waterMl: 250 });

    const response = await request(app)
      .get("/days")
      .query({ from: addDays(today(), -6), to: yesterday })
      .set("Authorization", user.auth);
    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      {
        date: threeDaysAgo,
        kcal: 0,
        kcalGoal: 2000,
        waterMl: 500,
        sleepHours: null,
        bedMinutes: null,
        wakeMinutes: null,
      },
      {
        date: yesterday,
        kcal: 1800,
        kcalGoal: 2000,
        waterMl: 0,
        sleepHours: null,
        bedMinutes: null,
        wakeMinutes: null,
      },
    ]);
  });

  it("rejects a missing, inverted or too long period", async () => {
    const user = await createUser("a@example.com");
    const list = (query: object) =>
      request(app).get("/days").query(query).set("Authorization", user.auth);

    expect((await list({})).status).toBe(400);
    expect((await list({ from: today(), to: addDays(today(), -1) })).status).toBe(400);
    expect((await list({ from: addDays(today(), -366), to: today() })).status).toBe(400);
    expect((await list({ from: addDays(today(), -365), to: today() })).status).toBe(200);
    expect((await list({ from: today(), to: today(), userId: "other" })).status).toBe(400);
    expect((await request(app).get("/days")).status).toBe(401);
  });

  it("rejects invalid values and unknown fields", async () => {
    const user = await createUser("a@example.com");
    const send = (body: object) =>
      request(app).patch(`/days/${today()}`).set("Authorization", user.auth).send(body);

    expect((await send({ waterMl: 10_001 })).status).toBe(400);
    expect((await send({ sleepHours: 25 })).status).toBe(400);
    expect((await send({ userId: "other", waterMl: 1 })).status).toBe(400);

    const badDate = await request(app).get("/days/2026-02-30").set("Authorization", user.auth);
    expect(badDate.status).toBe(400);
  });

  it("edits and deletes own meals", async () => {
    const user = await createUser("a@example.com");
    const created = await request(app)
      .post("/meals")
      .set("Authorization", user.auth)
      .send({ date: today(), items: [sampleItem] });

    const updated = await request(app)
      .patch(`/meals/${created.body.id}`)
      .set("Authorization", user.auth)
      .send({ items: [{ ...sampleItem, name: "Ovo", kcal: 80 }] });
    expect(updated.body.items).toHaveLength(1);
    expect(updated.body.items[0].name).toBe("Ovo");

    const removed = await request(app)
      .delete(`/meals/${created.body.id}`)
      .set("Authorization", user.auth);
    expect(removed.status).toBe(204);
  });

  it("serves the version without login", async () => {
    const response = await request(app).get("/version");
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("latest");
    expect(response.body).toHaveProperty("minimum");
  });
});

describe("frequent meals", () => {
  beforeEach(resetDatabase);

  const dish = (...names: string[]) => names.map((name) => ({ ...sampleItem, name }));

  async function eat(auth: string, items: object[]) {
    const response = await request(app)
      .post("/meals")
      .set("Authorization", auth)
      .send({ date: today(), source: "repeat", items });
    expect(response.status).toBe(201);
    return response.body as { id: string; source: string };
  }

  const storeMeal = (userId: string, daysAgo: number, name: string) =>
    prisma.meal.create({
      data: {
        userId,
        date: addDays(today(), -daysAgo),
        source: "manual",
        items: { create: dish(name) },
      },
    });

  const listFrequent = (auth: string) =>
    request(app).get("/meals/frequent").set("Authorization", auth);

  const names = (body: { items: { name: string }[] }[]) =>
    body.map((meal) => meal.items.map((item) => item.name).join(" + "));

  it("requires a session", async () => {
    expect((await request(app).get("/meals/frequent")).status).toBe(401);
  });

  it("lists the most eaten first and breaks ties by the most recent", async () => {
    const { auth } = await createUser("a@example.com");
    await eat(auth, dish("Ovo"));
    await eat(auth, dish("Ovo"));
    await eat(auth, dish("Banana"));
    await eat(auth, dish("Iogurte"));

    const response = await listFrequent(auth);
    expect(response.status).toBe(200);
    expect(names(response.body)).toEqual(["Ovo", "Iogurte", "Banana"]);
  });

  it("joins the same foods and keeps the amounts of the last time", async () => {
    const { auth } = await createUser("a@example.com");
    await eat(auth, dish("Arroz", "Frango"));
    const latest = await eat(auth, [
      { ...sampleItem, name: "frango", grams: 200 },
      { ...sampleItem, name: "ARROZ", grams: 180 },
    ]);

    const response = await listFrequent(auth);
    expect(response.body).toHaveLength(1);
    expect(Object.keys(response.body[0]).sort()).toEqual(["id", "items"]);
    expect(response.body[0].id).toBe(latest.id);
    expect(response.body[0].items).toEqual(
      expect.arrayContaining([
        { ...sampleItem, name: "frango", grams: 200 },
        { ...sampleItem, name: "ARROZ", grams: 180 },
      ]),
    );
  });

  it("only looks at the last 30 days", async () => {
    const { user, auth } = await createUser("a@example.com");
    await storeMeal(user.id, 30, "Antigo");
    await storeMeal(user.id, 29, "No limite");

    expect(names((await listFrequent(auth)).body)).toEqual(["No limite"]);
  });

  it("answers with 10 meals at most", async () => {
    const { user, auth } = await createUser("a@example.com");
    await Promise.all(
      Array.from({ length: 11 }, (_, index) => storeMeal(user.id, 0, `Prato ${index}`)),
    );

    expect((await listFrequent(auth)).body).toHaveLength(10);
  });

  it("saves a repeated meal with its own source", async () => {
    const { auth } = await createUser("a@example.com");
    expect((await eat(auth, dish("Ovo"))).source).toBe("repeat");
  });
});
