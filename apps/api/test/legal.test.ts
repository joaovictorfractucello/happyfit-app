import request from "supertest";
import { describe, expect, it } from "vitest";
import { privacyPolicy } from "../src/features/legal/legal-content";
import { renderLegalPage } from "../src/features/legal/legal.pages";
import { buildTestApp } from "./helpers";

const { app } = buildTestApp();

describe("legal pages", () => {
  it.each([
    ["/privacy", "Política de privacidade"],
    ["/terms", "Termos de uso"],
  ])("serves %s without a session", async (path, title) => {
    const response = await request(app).get(path);
    expect(response.status).toBe(200);
    expect(response.type).toBe("text/html");
    expect(response.text).toContain(`<h1>${title}</h1>`);
  });

  it("escapes the contact that comes from the environment", () => {
    const page = renderLegalPage(privacyPolicy({ name: "<b>x</b>", email: "a@example.com" }));
    expect(page).not.toContain("<b>");
  });
});
