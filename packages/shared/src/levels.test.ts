import { describe, expect, it } from "vitest";
import {
  MAX_DAILY_XP,
  calculateDayXp,
  levelFromXp,
  summarizeLevels,
  titleForLevel,
  xpToReachLevel,
} from "./levels";

const goals = { kcalGoal: 2000, proteinGoal: 100, waterGoal: 2000 };

describe("calculateDayXp", () => {
  it("gives 20 XP per goal, 80 when every goal is reached", () => {
    const xp = calculateDayXp({ kcal: 2000, proteinG: 100, sleepHours: 8, waterMl: 2000 }, goals);
    expect(xp).toEqual({ food: 40, sleep: 20, water: 20 });
    expect(MAX_DAILY_XP).toBe(80);
  });

  it("accepts protein from 90% of the goal", () => {
    const base = { kcal: 0, sleepHours: null, waterMl: 0 };
    expect(calculateDayXp({ ...base, proteinG: 90 }, goals).food).toBe(20);
    expect(calculateDayXp({ ...base, proteinG: 89 }, goals).food).toBe(0);
  });

  it("accepts calories within 10% above or below the goal", () => {
    const base = { proteinG: 0, sleepHours: null, waterMl: 0 };
    expect(calculateDayXp({ ...base, kcal: 1800 }, goals).food).toBe(20);
    expect(calculateDayXp({ ...base, kcal: 2200 }, goals).food).toBe(20);
    expect(calculateDayXp({ ...base, kcal: 2201 }, goals).food).toBe(0);
    expect(calculateDayXp({ ...base, kcal: 1799 }, goals).food).toBe(0);
  });

  it("scores sleep and water independently, one never blocks the other", () => {
    const base = { kcal: 0, proteinG: 0 };
    const slept = calculateDayXp({ ...base, sleepHours: 7, waterMl: 1999 }, goals);
    expect(slept).toMatchObject({ sleep: 20, water: 0 });
    const drank = calculateDayXp({ ...base, sleepHours: 6.9, waterMl: 2000 }, goals);
    expect(drank).toMatchObject({ sleep: 0, water: 20 });
    const neither = calculateDayXp({ ...base, sleepHours: null, waterMl: 0 }, goals);
    expect(neither).toMatchObject({ sleep: 0, water: 0 });
  });

  it("gives nothing when goals are zero", () => {
    const zeroGoals = { kcalGoal: 0, proteinGoal: 0, waterGoal: 0 };
    const xp = calculateDayXp({ kcal: 0, proteinG: 0, sleepHours: null, waterMl: 0 }, zeroGoals);
    expect(xp).toEqual({ food: 0, sleep: 0, water: 0 });
  });
});

describe("level curve", () => {
  it("costs 30 + 10n XP to go from level n to n + 1", () => {
    expect(xpToReachLevel(2)).toBe(40);
    expect(xpToReachLevel(3)).toBe(90);
  });

  it("matches the spec total for level 50", () => {
    expect(xpToReachLevel(50)).toBe(13720);
  });

  it("derives the level from XP", () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(39)).toBe(1);
    expect(levelFromXp(40)).toBe(2);
    expect(levelFromXp(13720)).toBe(50);
    expect(levelFromXp(13719)).toBe(49);
  });
});

describe("titleForLevel", () => {
  it("returns title and phase from the spec table", () => {
    expect(titleForLevel(1)).toMatchObject({ title: "Filhote", phase: "V" });
    expect(titleForLevel(2)).toMatchObject({ title: "Filhote", phase: "V" });
    expect(titleForLevel(3)).toMatchObject({ title: "Filhote", phase: "IV" });
    expect(titleForLevel(9)).toMatchObject({ title: "Filhote", phase: "I" });
    expect(titleForLevel(10)).toMatchObject({ title: "Nadador", phase: "V" });
    expect(titleForLevel(22)).toMatchObject({ title: "Nadador", phase: "I" });
    expect(titleForLevel(24)).toMatchObject({ title: "Nadador", phase: "I" });
    expect(titleForLevel(25)).toMatchObject({ title: "Caçador", phase: "V" });
    expect(titleForLevel(47)).toMatchObject({ title: "Imperador", phase: "I" });
  });

  it("keeps Lenda without phase after level 50", () => {
    expect(titleForLevel(50)).toMatchObject({ title: "Lenda", phase: null });
    expect(titleForLevel(80)).toMatchObject({ title: "Lenda", phase: null });
  });
});

describe("summarizeLevels", () => {
  it("sums XP of the three pillars into the account level, each pillar with its own level", () => {
    const summary = summarizeLevels([
      { food: 40, sleep: 20, water: 20 },
      { food: 20, sleep: 0, water: 0 },
    ]);
    expect(summary).toMatchObject({
      totalXp: 100,
      level: 3,
      xpIntoLevel: 10,
      xpForNextLevel: 60,
      foodXp: 60,
      foodLevel: 2,
      sleepXp: 20,
      sleepLevel: 1,
      waterXp: 20,
      waterLevel: 1,
      title: "Filhote",
    });
  });

  it("reaches level 2 with one perfect day", () => {
    expect(summarizeLevels([{ food: 40, sleep: 20, water: 20 }]).level).toBe(2);
  });

  it("starts at level 1 with no history", () => {
    expect(summarizeLevels([])).toMatchObject({ level: 1, totalXp: 0, xpIntoLevel: 0 });
  });
});
