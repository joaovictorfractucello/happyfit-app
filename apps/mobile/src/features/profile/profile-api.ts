import type { ChangePasswordInput, DeleteAccountInput, Goals } from "@happyfit/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api-client";
import { accountQueryKey, type Account } from "../auth/account";
import { forgetLogin } from "../auth/remembered-login";
import { useSession } from "../auth/session";
import { forgetVictories } from "../day/victory-seen";
import { forgetHatched } from "../hatch/hatch-store";
import { forgetCelebratedLevel } from "../level-up/celebrated-level";
import { forgetReminderSwitches } from "../reminders/reminder-preferences";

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
    mutationFn: (goals: Partial<Goals>) => api.patch<Account>("/me/profile", goals),
    onSuccess: (account) => {
      queryClient.setQueryData(accountQueryKey, account);
      return queryClient.invalidateQueries({ queryKey: ["day"] });
    },
  });
}

export function useWithdrawAi() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete<Account>("/me/consents/ai"),
    onSuccess: (account) => queryClient.setQueryData(accountQueryKey, account),
  });
}

export function useDeleteAccount(userId: string) {
  const { signOut } = useSession();
  return useMutation({
    mutationFn: (input: DeleteAccountInput) => api.delete<void>("/me", input),
    onSuccess: async () => {
      await Promise.allSettled([
        forgetLogin(),
        forgetHatched(userId),
        forgetVictories(userId),
        forgetCelebratedLevel(userId),
        forgetReminderSwitches(userId),
      ]);
      await signOut();
    },
    gcTime: 0,
  });
}
