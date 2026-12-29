import * as SecureStore from "expo-secure-store";

export type SignInMethod = "google" | "github" | "email";

const LAST_SIGN_IN_KEY = "happyfit.lastSignInMethod";
const METHODS: readonly string[] = ["google", "github", "email"];

export async function readLastSignIn(): Promise<SignInMethod | null> {
  const stored = await SecureStore.getItemAsync(LAST_SIGN_IN_KEY);
  return stored && METHODS.includes(stored) ? (stored as SignInMethod) : null;
}

export async function rememberSignIn(method: SignInMethod): Promise<void> {
  await SecureStore.setItemAsync(LAST_SIGN_IN_KEY, method);
}
