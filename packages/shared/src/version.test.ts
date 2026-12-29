import { describe, expect, it } from "vitest";
import { updateStatus } from "./version";

const published = { latest: "1.2.0", minimum: "1.1.0" };

describe("updateStatus", () => {
  it("does nothing on the latest version or a newer one", () => {
    expect(updateStatus("1.2.0", published)).toBe("current");
    expect(updateStatus("1.3.0", published)).toBe("current");
  });

  it("offers the update when a newer version exists and this one still works", () => {
    expect(updateStatus("1.1.0", published)).toBe("available");
    expect(updateStatus("1.1.9", published)).toBe("available");
  });

  it("requires the update below the minimum version", () => {
    expect(updateStatus("1.0.9", published)).toBe("required");
  });

  it("compares each part as a number", () => {
    expect(updateStatus("1.9.0", { latest: "1.10.0", minimum: "1.0.0" })).toBe("available");
    expect(updateStatus("10.0.0", { latest: "9.0.0", minimum: "9.0.0" })).toBe("current");
  });

  it("never blocks the app because of an answer it cannot read", () => {
    expect(updateStatus("1.0.0", null)).toBe("current");
    expect(updateStatus("1.0.0", { latest: "v2", minimum: "2" })).toBe("current");
    expect(updateStatus("unknown", published)).toBe("current");
  });
});
