import { describe, expect, it } from "vitest";
import {
  MAX_DAILY_XP,
  MAX_DAILY_XP_BY_PILLAR,
  calculateDayXp,
  evolutionBetween,
  levelFromXp,
  stageForLevel,
  summarizeLevels,
  xpToReachLevel,
} from "./levels";

const goals = { kcalGoal: 2000, proteinGoal: 100, waterGoal: 2000, sleepGoalHours: 7 };

describe("calculateDayXp", () => {
  it("follows the person's own sleep goal", () => {
    const night = { kcal: 0, proteinG: 0, sleepHours: 6, waterMl: 0 };
    expect(calculateDayXp(night, goals).sleep).toBe(0);
    expect(calculateDayXp(night, { ...goals, sleepGoalHours: 6 }).sleep).toBe(20);
  });

  it("gives 20 XP per goal, 80 when every goal is reached", () => {
    const xp = calculateDayXp({ kcal: 2000, proteinG: 100, sleepHours: 8, waterMl: 2000 }, goals);
    expect(xp).toEqual({ food: 40, sleep: 20, water: 20 });
    expect(xp).toEqual(MAX_DAILY_XP_BY_PILLAR);
    expect(MAX_DAILY_XP).toBe(80);
  });

  it("completes the food pillar only with protein and calories together", () => {
    const base = { sleepHours: null, waterMl: 0 };
    const complete = MAX_DAILY_XP_BY_PILLAR.food;
    expect(calculateDayXp({ ...base, kcal: 2000, proteinG: 90 }, goals).food).toBe(complete);
    expect(calculateDayXp({ ...base, kcal: 2000, proteinG: 89 }, goals).food).not.toBe(complete);
    expect(calculateDayXp({ ...base, kcal: 2201, proteinG: 90 }, goals).food).not.toBe(complete);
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
    const zeroGoals = { kcalGoal: 0, proteinGoal: 0, waterGoal: 0, sleepGoalHours: 7 };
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

describe("stageForLevel", () => {
  it("grows from Filhote to Jovem at level 5 and to Adulto at level 12", () => {
    expect(stageForLevel(1).id).toBe("filhote");
    expect(stageForLevel(4).id).toBe("filhote");
    expect(stageForLevel(5).id).toBe("jovem");
    expect(stageForLevel(11).id).toBe("jovem");
    expect(stageForLevel(12).id).toBe("adulto");
  });

  it("stays Adulto after level 20", () => {
    expect(stageForLevel(80)).toMatchObject({ id: "adulto", name: "Adulto" });
  });
});

describe("evolutionBetween", () => {
  it("evolves when a level crosses into the next stage", () => {
    expect(evolutionBetween(4, 5)).toMatchObject({ from: { id: "filhote" }, to: { id: "jovem" } });
    expect(evolutionBetween(11, 12)).toMatchObject({ from: { id: "jovem" }, to: { id: "adulto" } });
  });

  it("goes straight to the last stage when several levels come at once", () => {
    expect(evolutionBetween(4, 12)).toMatchObject({
      from: { id: "filhote" },
      to: { id: "adulto" },
    });
  });

  it("does not evolve inside a stage or when the level drops", () => {
    expect(evolutionBetween(5, 6)).toBeNull();
    expect(evolutionBetween(5, 4)).toBeNull();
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
      stage: { id: "filhote" },
    });
  });

  it("reaches level 2 with one perfect day", () => {
    expect(summarizeLevels([{ food: 40, sleep: 20, water: 20 }]).level).toBe(2);
  });

  it("starts at level 1 with no history", () => {
    expect(summarizeLevels([])).toMatchObject({ level: 1, totalXp: 0, xpIntoLevel: 0 });
  });
});
