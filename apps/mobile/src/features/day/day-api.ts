import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { calculateDayXp, type Goals, type LevelSummary } from "@happyfit/shared";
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
  source: "manual" | "photo" | "text";
  createdAt: string;
  items: MealItem[];
};

export type Day = {
  date: string;
  waterMl: number;
  creatine: boolean;
  sleepHours: number | null;
  goals: Goals;
  totals: { kcal: number; proteinG: number; carbsG: number; fatG: number };
  meals: Meal[];
  xp: { food: number; sleep: number; water: number; total: number };
};

export type DayChanges = Partial<Pick<Day, "waterMl" | "creatine" | "sleepHours">>;

const dayQueryKey = (date: string) => ["day", date] as const;
const levelsQueryKey = ["levels"] as const;

export function useDay(date: string) {
  return useQuery({
    queryKey: dayQueryKey(date),
    queryFn: () => api.get<Day>(`/days/${date}`),
    placeholderData: keepPreviousData,
  });
}

export function useLevels() {
  return useQuery({ queryKey: levelsQueryKey, queryFn: () => api.get<LevelSummary>("/levels") });
}

function applyChanges(day: Day, changes: DayChanges): Day {
  const next = { ...day, ...changes };
  const xp = calculateDayXp(
    {
      kcal: next.totals.kcal,
      proteinG: next.totals.proteinG,
      sleepHours: next.sleepHours,
      waterMl: next.waterMl,
    },
    { kcalGoal: next.goals.kcal, proteinGoal: next.goals.proteinG, waterGoal: next.goals.waterMl },
  );
  return { ...next, xp: { ...xp, total: xp.food + xp.sleep + xp.water } };
}

export function useUpdateDay(date: string) {
  const queryClient = useQueryClient();
  const queryKey = dayQueryKey(date);
  return useMutation({
    mutationKey: queryKey,
    scope: { id: `day-${date}` },
    mutationFn: (changes: DayChanges) => api.patch<Day>(`/days/${date}`, changes),
    onMutate: async (changes) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Day>(queryKey);
      if (previous) queryClient.setQueryData(queryKey, applyChanges(previous, changes));
      return { previous };
    },
    onError: (_error, _changes, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSuccess: (day) => {
      // Quick taps queue up; only the last answer may replace the optimistic value, or the number flickers back.
      if (queryClient.isMutating({ mutationKey: queryKey }) <= 1) {
        queryClient.setQueryData(queryKey, day);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: levelsQueryKey }),
  });
}
