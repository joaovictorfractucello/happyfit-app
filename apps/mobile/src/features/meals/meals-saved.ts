import { useSyncExternalStore } from "react";

let mealsSaved = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function markMealSaved() {
  mealsSaved += 1;
  listeners.forEach((listener) => listener());
}

export function useMealsSaved(): number {
  return useSyncExternalStore(subscribe, () => mealsSaved);
}
