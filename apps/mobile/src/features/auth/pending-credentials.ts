import type { LoginInput } from "@happyfit/shared";

let pending: LoginInput | null = null;

export const pendingCredentials = {
  hold: (credentials: LoginInput) => {
    pending = credentials;
  },
  take: () => pending,
  clear: () => {
    pending = null;
  },
};
