import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  calculateDayXp,
  sleepHoursBetween,
  type Goals,
  type LevelSummary,
  type MealSource,
} from "@happyfit/shared";
import { useCallback, useEffect, useRef } from "react";
import { api } from "../../lib/api-client";

export type MealItem = {
  name: string;
  grams: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export type Meal = {
  id: string;
  date: string;
  source: MealSource;
  createdAt: string;
  items: MealItem[];
};

export type Day = {
  date: string;
  waterMl: number;
  sleepHours: number | null;
  bedMinutes: number | null;
  wakeMinutes: number | null;
  goals: Goals;
  totals: { kcal: number; proteinG: number; carbsG: number; fatG: number };
  meals: Meal[];
  xp: { food: number; sleep: number; water: number; total: number };
};

export type RecordedDay = {
  date: string;
  kcal: number;
  kcalGoal: number;
  waterMl: number;
  sleepHours: number | null;
  bedMinutes: number | null;
  wakeMinutes: number | null;
};

export type DayChanges = Partial<{
  waterMl: number;
  sleepHours: number;
  bedMinutes: number;
  wakeMinutes: number;
}>;

export const dayQueryKey = (date: string) => ["day", date] as const;
const SAVE_DELAY_MS = 800;
const levelsQueryKey = ["levels"] as const;
const recordedDaysQueryKey = ["recorded-days"] as const;

export function useDay(date: string) {
  return useQuery({
    queryKey: dayQueryKey(date),
    queryFn: () => api.get<Day>(`/days/${date}`),
    placeholderData: keepPreviousData,
  });
}

export function useRecordedDays(from: string, to: string) {
  return useQuery({
    queryKey: [...recordedDaysQueryKey, from, to],
    queryFn: () => api.get<RecordedDay[]>(`/days?from=${from}&to=${to}`),
  });
}

export function useRefreshSummaries() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: levelsQueryKey }),
      queryClient.invalidateQueries({ queryKey: recordedDaysQueryKey }),
    ]);
}

export function useLevels() {
  return useQuery({ queryKey: levelsQueryKey, queryFn: () => api.get<LevelSummary>("/levels") });
}

function applyChanges(day: Day, changes: DayChanges): Day {
  const next = { ...day, ...changes };
  if (changes.bedMinutes !== undefined && changes.wakeMinutes !== undefined) {
    next.sleepHours = sleepHoursBetween(changes.bedMinutes, changes.wakeMinutes);
  }
  const xp = calculateDayXp(
    {
      kcal: next.totals.kcal,
      proteinG: next.totals.proteinG,
      sleepHours: next.sleepHours,
      waterMl: next.waterMl,
    },
    {
      kcalGoal: next.goals.kcal,
      proteinGoal: next.goals.proteinG,
      waterGoal: next.goals.waterMl,
      sleepGoalHours: next.goals.sleepGoalHours,
    },
  );
  return { ...next, xp: { ...xp, total: xp.food + xp.sleep + xp.water } };
}

export function useUpdateDay(date: string) {
  const queryClient = useQueryClient();
  const refreshSummaries = useRefreshSummaries();
  const pending = useRef<DayChanges>({});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hasPending = () => Object.keys(pending.current).length > 0;
  const { mutate, isError, error } = useMutation({
    mutationKey: dayQueryKey(date),
    scope: { id: `day-${date}` },
    mutationFn: (changes: DayChanges) => api.patch<Day>(`/days/${date}`, changes),
    onSuccess: (day) => {
      // An older answer must not replace what was tapped after it was sent.
      if (!hasPending() && queryClient.isMutating({ mutationKey: dayQueryKey(date) }) <= 1) {
        queryClient.setQueryData(dayQueryKey(date), day);
      }
    },
    onError: () => queryClient.invalidateQueries({ queryKey: dayQueryKey(date) }),
    onSettled: refreshSummaries,
  });

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    if (!hasPending()) return;
    mutate(pending.current);
    pending.current = {};
  }, [mutate]);

  useEffect(() => flush, [flush]);

  function save(changes: DayChanges) {
    void queryClient.cancelQueries({ queryKey: dayQueryKey(date) });
    queryClient.setQueryData<Day>(dayQueryKey(date), (day) => day && applyChanges(day, changes));
    pending.current = { ...pending.current, ...changes };
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
  }

  return { mutate: save, isError, error };
}
