import { Glyph } from "../home/HomeIcons";
import type { SleepTimes } from "./SleepDial";

const MARKERS = {
  bedMinutes: { glyph: "moon", color: "#FFF0BF" },
  wakeMinutes: { glyph: "sun", color: "#FFC64F" },
} as const;

type SleepMarkerProps = { time: keyof SleepTimes; size: number };

export function SleepMarker({ time, size }: SleepMarkerProps) {
  const { glyph, color } = MARKERS[time];
  return <Glyph name={glyph} color={color} size={size} />;
}
