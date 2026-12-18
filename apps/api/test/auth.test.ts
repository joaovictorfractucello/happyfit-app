import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import {
  BREACHED_PASSWORD,
  TEST_PASSWORD,
  asIp,
  buildTestApp,
  createUser,
  resetDatabase,
} from "./helpers";

const { app, email } = buildTestApp();

const registration = {
  name: "Ana Souza",
  email: "ana@example.com",
  password: TEST_PASSWORD,
  age18: true,
  terms: true,
};

const register = (body: object = registration, ip = "10.0.0.1") =>
  asIp(request(app).post("/auth/register").send(body), ip);
const login = (body: object, ip = "10.0.0.1") =>
  asIp(request(app).post("/auth/login").send(body), ip);

describe("register and confirm e-mail", () => {
  beforeEach(async () => {
    await resetDatabase();
    email.outbox = [];
  });

  it("creates the account, confirms by page button and logs in", async () => {
    expect((await register()).status).toBe(202);
    const token = email.tokenFor("ana@example.com");

    const early = await login({ email: "ana@example.com", password: TEST_PASSWORD });
    expect(early.status).toBe(403);
    expect(early.body.error.code).toBe("EMAIL_NOT_VERIFIED");

    const page = await request(app).get(`/auth/verify-email?token=${token}`);
    expect(page.status).toBe(200);
    expect(page.text).toContain("<form");
    expect((await prisma.user.findFirstOrThrow()).emailVerifiedAt).toBeNull();

    const confirm = await request(app).post("/auth/verify-email").type("form").send({ token });
    expect(confirm.status).toBe(200);

    const session = await login({ email: "ana@example.com", password: TEST_PASSWORD });
    expect(session.status).toBe(200);
    expect(session.body.token).toHaveLength(43);
    expect(session.body.user.email).toBe("ana@example.com");
    expect([...session.body.user.consents].sort()).toEqual(["AGE18", "TERMS"]);
    expect(JSON.stringify(session.body)).not.toContain("passwordHash");
  });

  it("only spends the link on the button press and only once", async () => {
    await register();
    const token = email.tokenFor("ana@example.com");

    await request(app).get(`/auth/verify-email?token=${token}`);
    const first = await request(app).post("/auth/verify-email").type("form").send({ token });
    const second = await request(app).post("/auth/verify-email").type("form").send({ token });
    expect(first.status).toBe(200);
    expect(second.status).toBe(400);
  });

  it("requires the 18+ and terms checkboxes", async () => {
    expect((await register({ ...registration, age18: false })).status).toBe(400);
    expect((await register({ ...registration, terms: false })).status).toBe(400);
  });

  it("does not accept role or blockedAt", async () => {
    expect((await register({ ...registration, role: "admin" })).status).toBe(400);
    expect((await register({ ...registration, blockedAt: null })).status).toBe(400);
  });

  it("refuses breached passwords", async () => {
    const response = await register({ ...registration, password: BREACHED_PASSWORD });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("BREACHED_PASSWORD");
  });

  it("answers the same whether or not the e-mail already exists", async () => {
    const fresh = await register();
    const again = await register();
    expect(again.status).toBe(fresh.status);
    expect(again.body).toEqual(fresh.body);
    expect(await prisma.user.count()).toBe(1);
    expect(email.lastTo("ana@example.com")?.subject).toContain("já tem conta");
  });

  it("treats gmail dots and +tags as the same person", async () => {
    await register({ ...registration, email: "joao.silva@gmail.com" });
    await register({ ...registration, email: "joaosilva+teste@gmail.com" }, "10.0.0.2");
    expect(await prisma.user.count()).toBe(1);
  });

  it("limits registrations per IP", async () => {
    for (let index = 0; index < 5; index += 1) {
      await register({ ...registration, email: `user${index}@example.com` });
    }
    const blocked = await register({ ...registration, email: "user9@example.com" });
    expect(blocked.status).toBe(429);
    expect(blocked.headers["retry-after"]).toBeDefined();
  });
});

describe("login", () => {
  beforeEach(async () => {
    await resetDatabase();
    email.outbox = [];
  });

  it("answers the same for a wrong password and an unknown e-mail", async () => {
    await createUser("ana@example.com");
    const wrongPassword = await login({ email: "ana@example.com", password: "wrong-password" });
    const unknown = await login({ email: "nobody@example.com", password: "wrong-password" });
    expect(wrongPassword.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(unknown.body).toEqual(wrongPassword.body);
  });

  it("blocks the 6th attempt without locking the account", async () => {
    await createUser("ana@example.com");
    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect((await login({ email: "ana@example.com", password: "wrong" })).status).toBe(401);
    }
    const sixth = await login({ email: "ana@example.com", password: TEST_PASSWORD });
    expect(sixth.status).toBe(429);

    const otherIp = await login({ email: "ana@example.com", password: TEST_PASSWORD }, "10.0.0.9");
    expect(otherIp.status).toBe(200);
  });

  it("logs out and the token stops working", async () => {
    const user = await createUser("ana@example.com");
    const out = await request(app).post("/auth/logout").set("Authorization", user.auth);
    expect(out.status).toBe(204);
    const after = await request(app).get("/me").set("Authorization", user.auth);
    expect(after.status).toBe(401);
  });

  it("stores only the hash of the session token", async () => {
    const user = await createUser("ana@example.com");
    const stored = await prisma.session.findMany();
    expect(stored.map((session) => session.id)).not.toContain(user.token);
  });
});

describe("password reset and change", () => {
  beforeEach(async () => {
    await resetDatabase();
    email.outbox = [];
  });

  it("resets by link, ends all sessions and does not log in", async () => {
    const user = await createUser("ana@example.com");
    expect(
      (await asIp(request(app).post("/auth/forgot-password").send({ email: "ana@example.com" })))
        .status,
    ).toBe(202);
    const token = email.tokenFor("ana@example.com");

    const done = await request(app)
      .post("/auth/reset-password")
      .type("form")
      .send({ token, password: "a brand new passphrase" });
    expect(done.status).toBe(200);
    expect(done.headers["set-cookie"]).toBeUndefined();

    expect((await request(app).get("/me").set("Authorization", user.auth)).status).toBe(401);
    const newLogin = await login({ email: "ana@example.com", password: "a brand new passphrase" });
    expect(newLogin.status).toBe(200);

    const reuse = await request(app)
      .post("/auth/reset-password")
      .type("form")
      .send({ token, password: "another passphrase here" });
    expect(reuse.status).toBe(400);
  });

  it("answers 202 for unknown e-mails and sends nothing", async () => {
    const response = await asIp(
      request(app).post("/auth/forgot-password").send({ email: "nobody@example.com" }),
    );
    expect(response.status).toBe(202);
    expect(email.outbox).toHaveLength(0);
  });

  it("keeps the reset link valid when the new password is breached", async () => {
    await createUser("ana@example.com");
    await asIp(request(app).post("/auth/forgot-password").send({ email: "ana@example.com" }));
    const token = email.tokenFor("ana@example.com");

    const refused = await request(app)
      .post("/auth/reset-password")
      .type("form")
      .send({ token, password: BREACHED_PASSWORD });
    expect(refused.status).toBe(400);

    const accepted = await request(app)
      .post("/auth/reset-password")
      .type("form")
      .send({ token, password: "a brand new passphrase" });
    expect(accepted.status).toBe(200);
  });

  it("changes the password, keeps this session and ends the others", async () => {
    const current = await createUser("ana@example.com");
    const other = await login({ email: "ana@example.com", password: TEST_PASSWORD });

    const changed = await request(app)
      .post("/me/password")
      .set("Authorization", current.auth)
      .send({ currentPassword: TEST_PASSWORD, newPassword: "a brand new passphrase" });
    expect(changed.status).toBe(204);

    expect((await request(app).get("/me").set("Authorization", current.auth)).status).toBe(200);
    const otherSession = await request(app)
      .get("/me")
      .set("Authorization", `Bearer ${other.body.token}`);
    expect(otherSession.status).toBe(401);
  });

  it("asks for the current password when changing", async () => {
    const user = await createUser("ana@example.com");
    const response = await request(app)
      .post("/me/password")
      .set("Authorization", user.auth)
      .send({ currentPassword: "wrong", newPassword: "a brand new passphrase" });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_CURRENT_PASSWORD");
  });
});
