import { MAX_DAILY_XP_BY_PILLAR } from "@happyfit/shared";
import * as SecureStore from "expo-secure-store";
import type { Day } from "./day-api";

export type VictoryPillar = keyof typeof MAX_DAILY_XP_BY_PILLAR;

const PILLARS = Object.keys(MAX_DAILY_XP_BY_PILLAR) as VictoryPillar[];

const keyFor = (userId: string, pillar: VictoryPillar) => `happyfit.victory.${pillar}.${userId}`;

const isGoalMet = (day: Day, pillar: VictoryPillar) =>
  day.xp[pillar] === MAX_DAILY_XP_BY_PILLAR[pillar];

// A phone storage failure only skips the celebration, never the registration.
export function awaitsVictory(userId: string, pillar: VictoryPillar, day: Day) {
  try {
    return isGoalMet(day, pillar) && SecureStore.getItem(keyFor(userId, pillar)) !== day.date;
  } catch {
    return false;
  }
}

export function markVictorySeen(userId: string, pillar: VictoryPillar, date: string) {
  try {
    SecureStore.setItem(keyFor(userId, pillar), date);
    return true;
  } catch {
    return false;
  }
}

export const forgetVictories = (userId: string) =>
  Promise.all(PILLARS.map((pillar) => SecureStore.deleteItemAsync(keyFor(userId, pillar))));
