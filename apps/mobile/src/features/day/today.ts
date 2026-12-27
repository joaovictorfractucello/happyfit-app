import { todayInReferenceZone } from "@happyfit/shared";
import { useSyncExternalStore } from "react";
import { AppState } from "react-native";

const CHECK_INTERVAL_MS = 60_000;

function subscribe(checkToday: () => void) {
  const appState = AppState.addEventListener("change", checkToday);
  const timer = setInterval(checkToday, CHECK_INTERVAL_MS);
  return () => {
    appState.remove();
    clearInterval(timer);
  };
}

export function useToday(): string {
  return useSyncExternalStore(subscribe, () => todayInReferenceZone());
}
