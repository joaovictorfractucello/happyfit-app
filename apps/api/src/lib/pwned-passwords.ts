import { createHash } from "node:crypto";

const RANGE_URL = "https://api.pwnedpasswords.com/range/";
const TIMEOUT_MS = 3_000;

export type PasswordBreachResult = "breached" | "safe" | "unavailable";
export type PasswordBreachChecker = (password: string) => Promise<PasswordBreachResult>;

function rangeContains(range: string, suffix: string): boolean {
  return range.split("\n").some((line) => {
    const [lineSuffix, count] = line.trim().split(":");
    return lineSuffix === suffix && Number(count) > 0;
  });
}

export const checkPasswordBreach: PasswordBreachChecker = async (password) => {
  const sha1 = createHash("sha1").update(password).digest("hex").toUpperCase();
  try {
    const response = await fetch(`${RANGE_URL}${sha1.slice(0, 5)}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return "unavailable";
    return rangeContains(await response.text(), sha1.slice(5)) ? "breached" : "safe";
  } catch {
    return "unavailable";
  }
};
