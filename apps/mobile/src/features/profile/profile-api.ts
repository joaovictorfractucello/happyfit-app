import type { ChangePasswordInput, Goals } from "@happyfit/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api-client";
import { accountQueryKey, type Account } from "../auth/account";

export function useUpdateName() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => api.patch<Account>("/me", { name }),
    onSuccess: (account) => queryClient.setQueryData(accountQueryKey, account),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => api.post<void>("/me/password", input),
    gcTime: 0,
  });
}

export function useUpdateGoals() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (goals: Goals) => api.patch<Account>("/me/profile", goals),
    onSuccess: (account) => {
      queryClient.setQueryData(accountQueryKey, account);
      return queryClient.invalidateQueries({ queryKey: ["day"] });
    },
  });
}
