export const XP_PER_GOAL = 20;
export const MAX_DAILY_XP_BY_PILLAR = {
  food: XP_PER_GOAL * 2,
  sleep: XP_PER_GOAL,
  water: XP_PER_GOAL,
} as const;
export const MAX_DAILY_XP =
  MAX_DAILY_XP_BY_PILLAR.food + MAX_DAILY_XP_BY_PILLAR.sleep + MAX_DAILY_XP_BY_PILLAR.water;
export const MIN_SLEEP_HOURS = 7;
export const PROTEIN_GOAL_SHARE = 0.9;
export const KCAL_TOLERANCE = 0.1;

export type DayTotals = {
  kcal: number;
  proteinG: number;
  sleepHours: number | null;
  waterMl: number;
};

export type DayGoals = {
  kcalGoal: number;
  proteinGoal: number;
  waterGoal: number;
};

export type DayXp = { food: number; sleep: number; water: number };

export function isKcalOnTarget(kcal: number, kcalGoal: number): boolean {
  return kcalGoal > 0 && Math.abs(kcal - kcalGoal) <= kcalGoal * KCAL_TOLERANCE;
}

export function calculateDayXp(totals: DayTotals, goals: DayGoals): DayXp {
  const proteinReached =
    goals.proteinGoal > 0 && totals.proteinG >= goals.proteinGoal * PROTEIN_GOAL_SHARE;
  const kcalOnTarget = isKcalOnTarget(totals.kcal, goals.kcalGoal);
  const sleepReached = (totals.sleepHours ?? 0) >= MIN_SLEEP_HOURS;
  const waterReached = goals.waterGoal > 0 && totals.waterMl >= goals.waterGoal;
  return {
    food: (proteinReached ? XP_PER_GOAL : 0) + (kcalOnTarget ? XP_PER_GOAL : 0),
    sleep: sleepReached ? XP_PER_GOAL : 0,
    water: waterReached ? XP_PER_GOAL : 0,
  };
}

export function xpToReachLevel(level: number): number {
  return 30 * (level - 1) + 5 * level * (level - 1);
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (xpToReachLevel(level + 1) <= xp) level += 1;
  return level;
}

export const PENGUIN_STAGES = [
  { id: "filhote", name: "Filhote", fromLevel: 1 },
  { id: "jovem", name: "Jovem", fromLevel: 5 },
  { id: "adulto", name: "Adulto", fromLevel: 12 },
] as const;

export type PenguinStage = (typeof PENGUIN_STAGES)[number];

export function stageForLevel(level: number): PenguinStage {
  return (
    [...PENGUIN_STAGES].reverse().find((stage) => level >= stage.fromLevel) ?? PENGUIN_STAGES[0]
  );
}

export type Evolution = { from: PenguinStage; to: PenguinStage };

export function evolutionBetween(fromLevel: number, toLevel: number): Evolution | null {
  const from = stageForLevel(fromLevel);
  const to = stageForLevel(toLevel);
  return to.fromLevel > from.fromLevel ? { from, to } : null;
}

export type LevelSummary = {
  stage: PenguinStage;
  totalXp: number;
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  foodXp: number;
  foodLevel: number;
  sleepXp: number;
  sleepLevel: number;
  waterXp: number;
  waterLevel: number;
};

export function summarizeLevels(days: DayXp[]): LevelSummary {
  const foodXp = days.reduce((sum, day) => sum + day.food, 0);
  const sleepXp = days.reduce((sum, day) => sum + day.sleep, 0);
  const waterXp = days.reduce((sum, day) => sum + day.water, 0);
  const totalXp = foodXp + sleepXp + waterXp;
  const level = levelFromXp(totalXp);
  return {
    stage: stageForLevel(level),
    totalXp,
    level,
    xpIntoLevel: totalXp - xpToReachLevel(level),
    xpForNextLevel: xpToReachLevel(level + 1) - xpToReachLevel(level),
    foodXp,
    foodLevel: levelFromXp(foodXp),
    sleepXp,
    sleepLevel: levelFromXp(sleepXp),
    waterXp,
    waterLevel: levelFromXp(waterXp),
  };
}
