import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";

const keyFor = (userId: string) => `happyfit.hatched.${userId}`;
const queryKeyFor = (userId: string) => ["hatched", userId] as const;

export const forgetHatched = (userId: string) => SecureStore.deleteItemAsync(keyFor(userId));

export function useHatched(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeyFor(userId ?? ""),
    queryFn: async () => (await SecureStore.getItemAsync(keyFor(userId ?? ""))) === "1",
    enabled: Boolean(userId),
    staleTime: Infinity,
  });
}

export function useMarkHatched(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (userId) await SecureStore.setItemAsync(keyFor(userId), "1");
    },
    onSuccess: () => queryClient.setQueryData(queryKeyFor(userId ?? ""), true),
  });
}

export function useResetHatched(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (userId) await forgetHatched(userId);
    },
    onSuccess: () => queryClient.setQueryData(queryKeyFor(userId ?? ""), false),
  });
}
