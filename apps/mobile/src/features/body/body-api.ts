import type { BodyMeasure, BodyMeasureInput } from "@happyfit/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api-client";

const bodyQueryKey = ["body-measures"] as const;

export function useBodyMeasures() {
  return useQuery({ queryKey: bodyQueryKey, queryFn: () => api.get<BodyMeasure[]>("/body") });
}

export function useSaveMeasure(date: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (measure: BodyMeasureInput) => api.put<BodyMeasure>(`/body/${date}`, measure),
    onSuccess: (saved) =>
      queryClient.setQueryData<BodyMeasure[]>(bodyQueryKey, (measures = []) =>
        [...measures.filter((measure) => measure.date !== saved.date), saved].sort((a, b) =>
          a.date.localeCompare(b.date),
        ),
      ),
  });
}
