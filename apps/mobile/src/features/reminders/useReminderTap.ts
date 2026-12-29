import type { ReminderKind } from "@happyfit/shared";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import type { RegisterMode } from "../day/RegisterSwitch";
import { forgetTappedReminder, useTappedReminder } from "./notifications";

const REGISTER_MODES: Record<ReminderKind, RegisterMode | null> = {
  sleep: "sleep",
  meal: "meal",
  water: "water",
  almostThere: "water",
  missYou: null,
};

export function useReminderTap() {
  const router = useRouter();
  const tapped = useTappedReminder();

  useEffect(() => {
    if (!tapped) return;
    forgetTappedReminder();
    const mode = REGISTER_MODES[tapped];
    if (mode) router.navigate({ pathname: "/register", params: { mode } });
    else router.navigate("/");
  }, [router, tapped]);
}
