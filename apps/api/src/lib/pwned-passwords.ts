import { createHash } from "node:crypto";

const RANGE_URL = "https://api.pwnedpasswords.com/range/";
const TIMEOUT_MS = 3_000;
const COMMON_PASSWORD_MIN_COUNT = 10_000;

export type CommonPasswordResult = "common" | "acceptable" | "unavailable";
export type CommonPasswordChecker = (password: string) => Promise<CommonPasswordResult>;

function countInRange(range: string, suffix: string): number {
  const match = range
    .split("\n")
    .map((line) => line.trim().split(":"))
    .find(([lineSuffix]) => lineSuffix === suffix);
  return Number(match?.[1] ?? 0);
}

export const checkCommonPassword: CommonPasswordChecker = async (password) => {
  const sha1 = createHash("sha1").update(password).digest("hex").toUpperCase();
  try {
    const response = await fetch(`${RANGE_URL}${sha1.slice(0, 5)}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return "unavailable";
    const count = countInRange(await response.text(), sha1.slice(5));
    return count >= COMMON_PASSWORD_MIN_COUNT ? "common" : "acceptable";
  } catch {
    return "unavailable";
  }
};
