import type { LoginInput } from "@happyfit/shared";

type PendingSignIn = { credentials: LoginInput; keepSignedIn: boolean };

let pending: PendingSignIn | null = null;

export const pendingCredentials = {
  hold: (credentials: LoginInput, keepSignedIn = true) => {
    pending = { credentials, keepSignedIn };
  },
  take: () => pending,
  clear: () => {
    pending = null;
  },
};
