const XP_PER_GOAL = 20;
const GOALS_PER_DAY = 4;
export const MAX_DAILY_XP = XP_PER_GOAL * GOALS_PER_DAY;
const MIN_SLEEP_HOURS = 7;
const PROTEIN_GOAL_SHARE = 0.9;
const KCAL_TOLERANCE = 0.1;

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

export function calculateDayXp(totals: DayTotals, goals: DayGoals): DayXp {
  const proteinReached =
    goals.proteinGoal > 0 && totals.proteinG >= goals.proteinGoal * PROTEIN_GOAL_SHARE;
  const kcalOnTarget =
    goals.kcalGoal > 0 && Math.abs(totals.kcal - goals.kcalGoal) <= goals.kcalGoal * KCAL_TOLERANCE;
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

const TITLES = [
  { title: "Filhote", color: "#B8D8F0", phases: [1, 3, 5, 7, 9] },
  { title: "Nadador", color: "#2DD4BF", phases: [10, 13, 16, 19, 22] },
  { title: "Caçador", color: "#A78BFA", phases: [25, 27, 29, 31, 33] },
  { title: "Imperador", color: "#FFCB45", phases: [35, 38, 41, 44, 47] },
  { title: "Lenda", color: "#FF4D4D", phases: [50] },
] as const;

const PHASE_NUMERALS = ["V", "IV", "III", "II", "I"] as const;

export type LevelTitle = {
  title: string;
  color: string;
  phase: string | null;
};

export function titleForLevel(level: number): LevelTitle {
  const current = [...TITLES].reverse().find((entry) => level >= entry.phases[0]) ?? TITLES[0];
  if (current.phases.length === 1)
    return { title: current.title, color: current.color, phase: null };
  const phaseIndex = current.phases.filter((start) => level >= start).length - 1;
  return {
    title: current.title,
    color: current.color,
    phase: PHASE_NUMERALS[phaseIndex] ?? null,
  };
}

export type LevelSummary = LevelTitle & {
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
    ...titleForLevel(level),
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
