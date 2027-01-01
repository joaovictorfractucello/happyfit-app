import { hasTimeArrived, todayInReferenceZone } from "@happyfit/shared";
import { useSyncExternalStore } from "react";
import { AppState } from "react-native";

const CHECK_INTERVAL_MS = 15_000;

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

function phoneClock(now = new Date()) {
  const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
  return { date, minutes: now.getHours() * 60 + now.getMinutes() };
}

export function useHasTimeArrived(date: string, minutes: number) {
  return useSyncExternalStore(subscribe, () => hasTimeArrived(date, minutes, phoneClock()));
}
