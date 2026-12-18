import { describe, expect, it } from "vitest";
import { canonicalEmail, loginSchema, registerSchema, resetPasswordSchema } from "./auth-schemas";

const validRegistration = {
  name: "Ana Souza",
  email: "Ana@Example.com ",
  password: "correct horse battery",
  age18: true,
  terms: true,
};

describe("canonicalEmail", () => {
  it("ignores dots and +tag on gmail.com", () => {
    expect(canonicalEmail("Maria.Souza+loja@gmail.com")).toBe("mariasouza@gmail.com");
  });

  it("treats googlemail.com as gmail.com", () => {
    expect(canonicalEmail("a.b@googlemail.com")).toBe("ab@gmail.com");
  });

  it("keeps dots and tags on other providers", () => {
    expect(canonicalEmail("A.B+x@Example.com")).toBe("a.b+x@example.com");
  });
});

describe("registerSchema", () => {
  it("normalizes the email", () => {
    expect(registerSchema.parse(validRegistration).email).toBe("ana@example.com");
  });

  it("requires the 18+ and terms checkboxes", () => {
    expect(registerSchema.safeParse({ ...validRegistration, age18: false }).success).toBe(false);
    expect(registerSchema.safeParse({ ...validRegistration, terms: undefined }).success).toBe(
      false,
    );
  });

  it("rejects fields outside the schema", () => {
    expect(registerSchema.safeParse({ ...validRegistration, role: "admin" }).success).toBe(false);
  });

  it("rejects short and oversized passwords", () => {
    expect(registerSchema.safeParse({ ...validRegistration, password: "1234567" }).success).toBe(
      false,
    );
    expect(
      registerSchema.safeParse({ ...validRegistration, password: "a".repeat(129) }).success,
    ).toBe(false);
  });
});

describe("loginSchema and resetPasswordSchema", () => {
  it("accepts any non-empty password on login", () => {
    expect(loginSchema.safeParse({ email: "a@b.co", password: "x" }).success).toBe(true);
  });

  it("requires a 43-character token to reset", () => {
    const password = "correct horse battery";
    expect(resetPasswordSchema.safeParse({ token: "short", password }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ token: "a".repeat(43), password }).success).toBe(true);
  });
});
