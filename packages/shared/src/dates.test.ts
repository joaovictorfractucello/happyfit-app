import { describe, expect, it } from "vitest";
import {
  addDays,
  ageOn,
  daysBetween,
  isCalendarDate,
  isInDiaryEditWindow,
  parseDayMonthYear,
  startOfWeek,
  todayInReferenceZone,
} from "./dates";

describe("parseDayMonthYear", () => {
  it("turns DD/MM/YYYY into an ISO date", () => {
    expect(parseDayMonthYear("05/03/1995")).toBe("1995-03-05");
  });

  it("rejects impossible or incomplete dates", () => {
    expect(parseDayMonthYear("31/02/1995")).toBeNull();
    expect(parseDayMonthYear("5/3/1995")).toBeNull();
    expect(parseDayMonthYear("")).toBeNull();
  });
});

describe("todayInReferenceZone", () => {
  it("uses the Sao Paulo calendar day, not UTC", () => {
    expect(todayInReferenceZone(new Date("2026-12-17T02:00:00Z"))).toBe("2026-12-16");
    expect(todayInReferenceZone(new Date("2026-12-17T03:00:00Z"))).toBe("2026-12-17");
  });
});

describe("isCalendarDate", () => {
  it("accepts real dates only", () => {
    expect(isCalendarDate("2026-12-17")).toBe(true);
    expect(isCalendarDate("2026-02-30")).toBe(false);
    expect(isCalendarDate("17/12/2026")).toBe(false);
  });
});

describe("diary window", () => {
  const now = new Date("2026-12-17T15:00:00Z");

  it("allows 7 days back and 1 day ahead", () => {
    expect(isInDiaryEditWindow("2026-12-10", now)).toBe(true);
    expect(isInDiaryEditWindow("2026-12-18", now)).toBe(true);
  });

  it("rejects older and farther dates", () => {
    expect(isInDiaryEditWindow("2026-12-09", now)).toBe(false);
    expect(isInDiaryEditWindow("2026-12-19", now)).toBe(false);
  });
});

describe("date arithmetic", () => {
  it("adds days across months", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(daysBetween("2026-12-01", "2026-12-17")).toBe(16);
  });

  it("starts the week on Monday, even when today is Sunday", () => {
    expect(startOfWeek("2026-12-21")).toBe("2026-12-21");
    expect(startOfWeek("2026-12-27")).toBe("2026-12-21");
    expect(startOfWeek("2027-01-01")).toBe("2026-12-28");
  });

  it("computes age around the birthday", () => {
    expect(ageOn("2000-12-18", "2026-12-17")).toBe(25);
    expect(ageOn("2000-12-17", "2026-12-17")).toBe(26);
  });
});
