import { addDays } from "@happyfit/shared";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { buildTestApp, createUser, resetDatabase, today } from "./helpers";

const { app } = buildTestApp();

const adultProfile = {
  birthDate: "1996-05-10",
  sex: "male",
  heightCm: 180,
  weightKg: 80,
  activity: "moderate",
  objective: "maintain",
};

describe("profile and goals", () => {
  beforeEach(resetDatabase);

  it("starts with generic goals", async () => {
    const user = await createUser("a@example.com");
    const me = await request(app).get("/me").set("Authorization", user.auth);
    expect(me.body.goalsAreGeneric).toBe(true);
    expect(me.body.goals).toEqual({
      kcal: 2000,
      proteinG: 100,
      carbsG: 250,
      fatG: 65,
      waterMl: 2000,
      sleepGoalHours: 7,
    });
  });

  it("suggests goals without saving", async () => {
    const user = await createUser("a@example.com");
    const response = await request(app)
      .post("/me/profile/suggest")
      .set("Authorization", user.auth)
      .send(adultProfile);
    expect(response.status).toBe(200);
    expect(response.body.goals.proteinG).toBe(160);
    expect(await prisma.profile.count()).toBe(0);
  });

  it("saves the profile and calculates the goals", async () => {
    const user = await createUser("a@example.com");
    const response = await request(app)
      .patch("/me/profile")
      .set("Authorization", user.auth)
      .send(adultProfile);
    expect(response.status).toBe(200);
    expect(response.body.goalsAreGeneric).toBe(false);
    expect(response.body.goals.proteinG).toBe(160);
    expect(response.body.profile.weightKg).toBe(80);
  });

  it("lets the user edit the goals by hand", async () => {
    const user = await createUser("a@example.com");
    const response = await request(app)
      .patch("/me/profile")
      .set("Authorization", user.auth)
      .send({ kcal: 2500, waterMl: 3000 });
    expect(response.body.goals).toMatchObject({ kcal: 2500, waterMl: 3000, proteinG: 100 });
  });

  it("keeps the day's goals frozen when the profile changes later", async () => {
    const user = await createUser("a@example.com");
    await request(app)
      .patch(`/days/${today()}`)
      .set("Authorization", user.auth)
      .send({ waterMl: 250 });
    await request(app).patch("/me/profile").set("Authorization", user.auth).send({ kcal: 3000 });

    const day = await request(app).get(`/days/${today()}`).set("Authorization", user.auth);
    expect(day.body.goals.kcal).toBe(2000);
  });

  it("rejects values outside the allowed ranges", async () => {
    const user = await createUser("a@example.com");
    const send = (body: object) =>
      request(app).patch("/me/profile").set("Authorization", user.auth).send(body);
    expect((await send({ weightKg: 24 })).status).toBe(400);
    expect((await send({ heightCm: 251 })).status).toBe(400);
    expect((await send({ waterMl: 20_000 })).status).toBe(400);
  });

  it("never accepts role or blockedAt", async () => {
    const user = await createUser("a@example.com");
    for (const body of [{ role: "admin" }, { blockedAt: null }, { weightKg: 70, role: "admin" }]) {
      const response = await request(app)
        .patch("/me/profile")
        .set("Authorization", user.auth)
        .send(body);
      expect(response.status).toBe(400);
    }
    const nameChange = await request(app)
      .patch("/me")
      .set("Authorization", user.auth)
      .send({ name: "Novo Nome", role: "admin" });
    expect(nameChange.status).toBe(400);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.user.id } })).role).toBe(
      "user",
    );
  });

  it("blocks the account for a minor and does not store the birth date", async () => {
    const user = await createUser("a@example.com");
    const minorBirth = addDays(today(), -365 * 15);
    const response = await request(app)
      .patch("/me/profile")
      .set("Authorization", user.auth)
      .send({ ...adultProfile, birthDate: minorBirth });
    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("ACCOUNT_BLOCKED");
    expect(await prisma.profile.count()).toBe(0);

    const retry = await request(app)
      .patch("/me/profile")
      .set("Authorization", user.auth)
      .send(adultProfile);
    expect(retry.status).toBe(403);

    const me = await request(app).get("/me").set("Authorization", user.auth);
    expect(me.body.blocked).toBe(true);
    const day = await request(app)
      .patch(`/days/${today()}`)
      .set("Authorization", user.auth)
      .send({ waterMl: 250 });
    expect(day.status).toBe(403);
  });

  it("updates the name", async () => {
    const user = await createUser("a@example.com");
    const response = await request(app)
      .patch("/me")
      .set("Authorization", user.auth)
      .send({ name: "Novo Nome" });
    expect(response.body.name).toBe("Novo Nome");
  });
});
