import { DIARY_DAYS_BACK, addDays, todayInReferenceZone } from "@happyfit/shared";
import { useSyncExternalStore } from "react";

type SelectedDay = { date: string; mealsSaved: number };

let current: SelectedDay = { date: todayInReferenceZone(), mealsSaved: 0 };
const listeners = new Set<() => void>();

function update(next: Partial<SelectedDay>) {
  current = { ...current, ...next };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSelectedDay() {
  const { date, mealsSaved } = useSyncExternalStore(subscribe, () => current);
  const today = todayInReferenceZone();
  const oldest = addDays(today, -DIARY_DAYS_BACK);
  return {
    date,
    today,
    mealsSaved,
    goBack: date > oldest ? () => update({ date: addDays(date, -1) }) : undefined,
    goForward: date < today ? () => update({ date: addDays(date, 1) }) : undefined,
    markMealSaved: () => update({ mealsSaved: current.mealsSaved + 1 }),
  };
}
