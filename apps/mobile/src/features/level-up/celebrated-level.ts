import * as SecureStore from "expo-secure-store";

const keyFor = (userId: string) => `happyfit.celebrated-level.${userId}`;

export function readCelebratedLevel(userId: string) {
  try {
    const stored = Number(SecureStore.getItem(keyFor(userId)));
    return stored > 0 ? stored : undefined;
  } catch {
    return undefined;
  }
}

// A phone storage failure only skips or repeats the celebration, never the registration.
export function markLevelCelebrated(userId: string, level: number) {
  try {
    SecureStore.setItem(keyFor(userId), String(level));
  } catch {
    return;
  }
}

export const forgetCelebratedLevel = (userId: string) =>
  SecureStore.deleteItemAsync(keyFor(userId));
