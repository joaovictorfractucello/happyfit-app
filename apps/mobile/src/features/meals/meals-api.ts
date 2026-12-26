import type { CreateMealInput } from "@happyfit/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api-client";

function useRefreshDay(date: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["day", date] }),
      queryClient.invalidateQueries({ queryKey: ["levels"] }),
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
