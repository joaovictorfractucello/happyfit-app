import { describe, expect, it } from "vitest";
import { checkPasswordRules, meetsPasswordRules } from "./password-rules";

describe("password rules", () => {
  it.each([
    ["Pingu42", { longEnough: false, hasUppercase: true, hasNumber: true }],
    ["pinguim42", { longEnough: true, hasUppercase: false, hasNumber: true }],
    ["PinguimGelado", { longEnough: true, hasUppercase: true, hasNumber: false }],
  ])("reports what is missing in %s", (password, expected) => {
    expect(checkPasswordRules(password)).toEqual(expected);
    expect(meetsPasswordRules(password)).toBe(false);
  });

  it("counts an accented capital as uppercase", () => {
    expect(checkPasswordRules("água é Ótima").hasUppercase).toBe(true);
    expect(checkPasswordRules("ótima água").hasUppercase).toBe(false);
  });

  it("accepts a complete password without a special character", () => {
    expect(meetsPasswordRules("Pinguimgelado42")).toBe(true);
  });
});
