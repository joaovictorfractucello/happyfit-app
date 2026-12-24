import { useQuery } from "@tanstack/react-query";
import type { Activity, Goals, Objective, Sex } from "@happyfit/shared";
import { api } from "../../lib/api-client";

export type Account = {
  id: string;
  name: string;
  email: string;
  blocked: boolean;
  hasPassword: boolean;
  hasGoogle: boolean;
  consents: string[];
  profile: {
    birthDate: string;
    sex: Sex;
    heightCm: number;
    weightKg: number;
    activity: Activity;
    objective: Objective;
  } | null;
  goals: Goals;
  goalsAreGeneric: boolean;
};

export const accountQueryKey = ["me"] as const;

export function useAccount() {
  return useQuery({ queryKey: accountQueryKey, queryFn: () => api.get<Account>("/me") });
}

const REQUIRED_CONSENTS = ["HEALTH", "TERMS", "AGE18"];

export function hasAllConsents(account: Account): boolean {
  return REQUIRED_CONSENTS.every((type) => account.consents.includes(type));
}
