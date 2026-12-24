import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "happyfit.session-token";

export const sessionStore = {
  read: () => SecureStore.getItemAsync(TOKEN_KEY),
  save: (token: string) => SecureStore.setItemAsync(TOKEN_KEY, token),
  clear: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};
