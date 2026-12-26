import {
  todayInReferenceZone,
  type AnalysisInput,
  type AnalysisQuota,
  type AnalysisResult,
} from "@happyfit/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api-client";
import { accountQueryKey, type Account } from "../auth/account";

const ANALYSIS_TIMEOUT_MS = 35_000;
const quotaQueryKey = ["analysis"] as const;

export function useAnalysisQuota() {
  return useQuery({
    queryKey: [...quotaQueryKey, todayInReferenceZone()],
    queryFn: () => api.get<AnalysisQuota>("/analysis"),
  });
}

export function useAnalyzeMeal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AnalysisInput) =>
      api.post<AnalysisResult>("/analysis", input, ANALYSIS_TIMEOUT_MS),
    onSettled: () => queryClient.invalidateQueries({ queryKey: quotaQueryKey }),
  });
}

export function useAcceptAi() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<Account>("/me/consents", { ai: true }),
    onSuccess: (account) => queryClient.setQueryData(accountQueryKey, account),
  });
}
