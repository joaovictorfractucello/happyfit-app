import * as Haptics from "expo-haptics";
import { useEffect } from "react";
import { useReducedMotion } from "react-native-reanimated";
import { encoreAfter, PEAK_PULSE_MS, vibrate } from "../../ui/vibrate";

const BUILD_UP = [
  { share: 0.1, ms: 12 },
  { share: 0.38, ms: 20 },
  { share: 0.66, ms: 30 },
];

export function useVictoryHaptics(started: boolean, peakSeconds: number) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!started) return;
    if (reducedMotion) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return;
    }
    const peakAt = peakSeconds * 1000;
    return vibrate([
      ...BUILD_UP.map(({ share, ms }) => ({ at: peakAt * share, ms })),
      { at: peakAt, ms: PEAK_PULSE_MS },
      encoreAfter(peakAt),
    ]);
  }, [started, peakSeconds, reducedMotion]);
}
