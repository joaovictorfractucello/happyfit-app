import type { CreateMealInput } from "@happyfit/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api-client";
import { useRefreshSummaries, type Meal } from "../day/day-api";

export type FrequentMeal = Pick<Meal, "id" | "items">;

const frequentMealsQueryKey = ["frequent-meals"] as const;

export function describeItems(items: Meal["items"]): string {
  return items.map((item) => item.name).join(", ");
}

export function useFrequentMeals() {
  return useQuery({
    queryKey: frequentMealsQueryKey,
    queryFn: () => api.get<FrequentMeal[]>("/meals/frequent"),
  });
}

function useRefreshDay(date: string) {
  const queryClient = useQueryClient();
  const refreshSummaries = useRefreshSummaries();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["day", date] }),
      queryClient.invalidateQueries({ queryKey: frequentMealsQueryKey }),
      refreshSummaries(),
    ]);
}

export function useCreateMeal(date: string) {
  const refreshDay = useRefreshDay(date);
  return useMutation({
    mutationFn: (meal: Pick<CreateMealInput, "source" | "items">) =>
      api.post<unknown>("/meals", { date, ...meal }),
    onSuccess: refreshDay,
  });
}

export function useDeleteMeal(date: string) {
  const refreshDay = useRefreshDay(date);
  return useMutation({
    mutationFn: (mealId: string) => api.delete<unknown>(`/meals/${mealId}`),
    onSettled: refreshDay,
  });
}
