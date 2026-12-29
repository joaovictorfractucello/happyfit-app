import { planReminders } from "@happyfit/shared";
import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { useAccount } from "../auth/account";
import { useDay } from "../day/day-api";
import { useToday } from "../day/today";
import { replaceReminders } from "./notifications";
import { useReminderSwitches } from "./reminder-preferences";

function useTimesOpened() {
  const [timesOpened, setTimesOpened] = useState(0);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") setTimesOpened((times) => times + 1);
    });
    return () => subscription.remove();
  }, []);
  return timesOpened;
}

export function useReminderSync() {
  const { data: account } = useAccount();
  const { data: enabled } = useReminderSwitches(account?.id);
  const today = useToday();
  const { data: day } = useDay(today);
  const timesOpened = useTimesOpened();

  useEffect(() => {
    if (!enabled || day?.date !== today) return;
    const reminders = planReminders({
      now: new Date(),
      day: {
        nightRecorded: day.sleepHours !== null,
        mealTimes: day.meals.map((meal) => new Date(meal.createdAt)),
        waterMl: day.waterMl,
        waterGoalMl: day.goals.waterMl,
      },
      enabled,
    });
    void replaceReminders(reminders);
  }, [day, enabled, timesOpened, today]);
}
