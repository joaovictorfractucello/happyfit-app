import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { buildTestApp, createUser, resetDatabase, sampleItem, today } from "./helpers";

const { app } = buildTestApp();

describe("data ownership", () => {
  beforeEach(resetDatabase);

  async function twoUsersWithAMeal() {
    const owner = await createUser("owner@example.com");
    const intruder = await createUser("intruder@example.com");
    const created = await request(app)
      .post("/meals")
      .set("Authorization", owner.auth)
      .send({ date: today(), items: [sampleItem] });
    expect(created.status).toBe(201);
    return { owner, intruder, mealId: created.body.id as string };
  }

  it("does not show another user's meals or totals", async () => {
    const { owner, intruder } = await twoUsersWithAMeal();

    const ownerDay = await request(app).get(`/days/${today()}`).set("Authorization", owner.auth);
    expect(ownerDay.body.meals).toHaveLength(1);

    const intruderDay = await request(app)
      .get(`/days/${today()}`)
      .set("Authorization", intruder.auth);
    expect(intruderDay.status).toBe(200);
    expect(intruderDay.body.meals).toEqual([]);
    expect(intruderDay.body.totals.kcal).toBe(0);
  });

  it("does not suggest another user's meals to repeat", async () => {
    const { owner, intruder } = await twoUsersWithAMeal();
    const frequent = (auth: string) =>
      request(app).get("/meals/frequent").set("Authorization", auth);

    expect((await frequent(owner.auth)).body).toHaveLength(1);
    expect((await frequent(intruder.auth)).body).toEqual([]);
  });

  it("answers 404 when changing another user's meal", async () => {
    const { intruder, mealId } = await twoUsersWithAMeal();
    const response = await request(app)
      .patch(`/meals/${mealId}`)
      .set("Authorization", intruder.auth)
      .send({ items: [{ ...sampleItem, name: "Trocado" }] });
    expect(response.status).toBe(404);
  });

  it("answers 404 when deleting another user's meal and keeps it", async () => {
    const { owner, intruder, mealId } = await twoUsersWithAMeal();
    const response = await request(app)
      .delete(`/meals/${mealId}`)
      .set("Authorization", intruder.auth);
    expect(response.status).toBe(404);

    const ownerDay = await request(app).get(`/days/${today()}`).set("Authorization", owner.auth);
    expect(ownerDay.body.meals).toHaveLength(1);
  });

  it("lists only the user's own days", async () => {
    const { owner, intruder } = await twoUsersWithAMeal();
    const list = (auth: string) =>
      request(app).get("/days").query({ from: today(), to: today() }).set("Authorization", auth);

    expect((await list(owner.auth)).body).toHaveLength(1);
    expect((await list(intruder.auth)).body).toEqual([]);
  });

  it("keeps XP and levels separate per user", async () => {
    const { owner, intruder } = await twoUsersWithAMeal();
    await request(app)
      .patch(`/days/${today()}`)
      .set("Authorization", owner.auth)
      .send({ sleepHours: 8 });

    const ownerLevels = await request(app).get("/levels").set("Authorization", owner.auth);
    const intruderLevels = await request(app).get("/levels").set("Authorization", intruder.auth);
    expect(ownerLevels.body.totalXp).toBe(20);
    expect(intruderLevels.body.totalXp).toBe(0);
  });
});
