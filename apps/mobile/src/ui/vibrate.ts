import { Vibration } from "react-native";

export type Pulse = { at: number; ms: number };

export const PEAK_PULSE_MS = 130;
export const encoreAfter = (peakAt: number): Pulse => ({ at: peakAt + 240, ms: 60 });

// Android reads the pattern as pause, buzz, pause, buzz.
export function vibrate(pulses: Pulse[]) {
  let elapsed = 0;
  const pattern = pulses.flatMap(({ at, ms }) => {
    const pause = Math.max(Math.round(at) - elapsed, 0);
    elapsed += pause + ms;
    return [pause, ms];
  });
  Vibration.vibrate(pattern);
  return () => Vibration.cancel();
}
