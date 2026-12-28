import * as Haptics from "expo-haptics";
import { useEffect } from "react";
import { Vibration } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

const BUILD_UP = [
  { share: 0.1, ms: 12 },
  { share: 0.38, ms: 20 },
  { share: 0.66, ms: 30 },
];
const PEAK_MS = 130;
const ENCORE = [110, 60];

// Android reads the pattern as pause, buzz, pause, buzz.
function victoryPattern(peakMs: number) {
  const pattern: number[] = [];
  let elapsed = 0;
  for (const { share, ms } of [...BUILD_UP, { share: 1, ms: PEAK_MS }]) {
    const pause = Math.max(Math.round(peakMs * share) - elapsed, 0);
    pattern.push(pause, ms);
    elapsed += pause + ms;
  }
  return [...pattern, ...ENCORE];
}

export function useVictoryHaptics(started: boolean, peakSeconds: number) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!started) return;
    if (reducedMotion) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return;
    }
    Vibration.vibrate(victoryPattern(peakSeconds * 1000));
    return () => Vibration.cancel();
  }, [started, peakSeconds, reducedMotion]);
}
