import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { checkCommonPassword } from "../src/lib/pwned-passwords";

const PASSWORD = "Pinguim1";
const suffix = createHash("sha1").update(PASSWORD).digest("hex").toUpperCase().slice(5);
const OTHER_LINE = `${"0".repeat(35)}:999999`;

function stubRange(body: string, status = 200) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(body, { status })),
  );
}

describe("checkCommonPassword", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [9_999, "acceptable"],
    [10_000, "common"],
  ])("with %i appearances answers %s", async (count, expected) => {
    stubRange(`${OTHER_LINE}\r\n${suffix}:${count}\r\n`);
    expect(await checkCommonPassword(PASSWORD)).toBe(expected);
  });

  it("accepts a password that is not on the list", async () => {
    stubRange(OTHER_LINE);
    expect(await checkCommonPassword(PASSWORD)).toBe("acceptable");
  });

  it("answers unavailable when the service fails", async () => {
    stubRange("", 503);
    expect(await checkCommonPassword(PASSWORD)).toBe("unavailable");
  });

  it("sends only the first five characters of the hash", async () => {
    stubRange(OTHER_LINE);
    await checkCommonPassword(PASSWORD);
    const url = String(vi.mocked(fetch).mock.calls[0]?.[0]);
    expect(url).toMatch(/\/range\/[0-9A-F]{5}$/);
  });
});
