import { MIN_SLEEP_HOURS } from "@happyfit/shared";
import * as Haptics from "expo-haptics";
import type { Day, DayChanges } from "./day-api";

const MAX_WATER_ML = 10_000;
const SLEEP_STEP_HOURS = 0.5;
export const MAX_SLEEP_HOURS = 24;

export function useRoutineActions(day: Day, onChange: (changes: DayChanges) => void) {
  function addWater(milliliters: number) {
    const waterMl = Math.min(Math.max(day.waterMl + milliliters, 0), MAX_WATER_ML);
    if (waterMl === day.waterMl) return;
    const reachesGoal = day.waterMl < day.goals.waterMl && waterMl >= day.goals.waterMl;
    void (reachesGoal
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : Haptics.selectionAsync());
    onChange({ waterMl });
  }

  function changeSleep(direction: 1 | -1) {
    const current = day.sleepHours;
    const sleepHours =
      current === null
        ? MIN_SLEEP_HOURS
        : Math.min(Math.max(current + direction * SLEEP_STEP_HOURS, 0), MAX_SLEEP_HOURS);
    void Haptics.selectionAsync();
    onChange({ sleepHours });
  }

  function toggleCreatine() {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange({ creatine: !day.creatine });
  }

  return { addWater, changeSleep, toggleCreatine };
}
