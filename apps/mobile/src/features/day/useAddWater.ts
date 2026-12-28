import * as Haptics from "expo-haptics";
import type { Day, DayChanges } from "./day-api";

const MAX_WATER_ML = 10_000;

export function useAddWater(day: Day, onChange: (changes: DayChanges) => void) {
  return (milliliters: number) => {
    const waterMl = Math.min(Math.max(day.waterMl + milliliters, 0), MAX_WATER_ML);
    if (waterMl === day.waterMl) return;
    const reachesGoal = day.waterMl < day.goals.waterMl && waterMl >= day.goals.waterMl;
    void (reachesGoal
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : Haptics.selectionAsync());
    onChange({ waterMl });
  };
}
