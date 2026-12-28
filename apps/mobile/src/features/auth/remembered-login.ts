import { loginSchema, type LoginInput } from "@happyfit/shared";
import * as SecureStore from "expo-secure-store";

const REMEMBERED_LOGIN_KEY = "happyfit.rememberedLogin";

export async function readRememberedLogin(): Promise<LoginInput | null> {
  const stored = await SecureStore.getItemAsync(REMEMBERED_LOGIN_KEY).catch(() => null);
  if (!stored) return null;
  const parsed = loginSchema.safeParse(JSON.parse(stored));
  return parsed.success ? parsed.data : null;
}

export async function rememberLogin(login: LoginInput, keep: boolean): Promise<void> {
  if (keep) await SecureStore.setItemAsync(REMEMBERED_LOGIN_KEY, JSON.stringify(login));
  else await forgetLogin();
}

export async function forgetLogin(): Promise<void> {
  await SecureStore.deleteItemAsync(REMEMBERED_LOGIN_KEY);
}

export async function replaceRememberedPassword(password: string): Promise<void> {
  const remembered = await readRememberedLogin();
  if (remembered) await rememberLogin({ ...remembered, password }, true);
}
