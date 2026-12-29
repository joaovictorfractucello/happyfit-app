import { updateStatus } from "@happyfit/shared";
import { useQuery } from "@tanstack/react-query";
import Constants from "expo-constants";
import { api } from "../../lib/api-client";

const HOUR_MS = 60 * 60 * 1000;

export function useUpdateStatus() {
  const published = useQuery({
    queryKey: ["version"],
    queryFn: () => api.get<unknown>("/version"),
    staleTime: HOUR_MS,
  });
  return updateStatus(Constants.expoConfig?.version ?? "", published.data);
}
