import { REMINDER_KINDS, type ReminderSwitches } from "@happyfit/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";

const keyFor = (userId: string) => `happyfit.reminders.${userId}`;
const queryKeyFor = (userId: string) => ["reminders", userId] as const;

export function switchAllReminders(on: boolean) {
  return Object.fromEntries(REMINDER_KINDS.map((kind) => [kind, on])) as ReminderSwitches;
}

function parseSwitches(stored: string): ReminderSwitches {
  const saved = JSON.parse(stored) as Partial<ReminderSwitches>;
  return { ...switchAllReminders(false), ...saved };
}

export const forgetReminderSwitches = (userId: string) =>
  SecureStore.deleteItemAsync(keyFor(userId));

// Null means the person was never asked.
export function useReminderSwitches(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeyFor(userId ?? ""),
    queryFn: async () => {
      const stored = await SecureStore.getItemAsync(keyFor(userId ?? ""));
      return stored ? parseSwitches(stored) : null;
    },
    enabled: Boolean(userId),
    staleTime: Infinity,
  });
}

export function useSaveReminderSwitches(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (switches: ReminderSwitches) => {
      if (userId) await SecureStore.setItemAsync(keyFor(userId), JSON.stringify(switches));
    },
    onMutate: (switches) => queryClient.setQueryData(queryKeyFor(userId ?? ""), switches),
    onError: () => queryClient.invalidateQueries({ queryKey: queryKeyFor(userId ?? "") }),
  });
}
