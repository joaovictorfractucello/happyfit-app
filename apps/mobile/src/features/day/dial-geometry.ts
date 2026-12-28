export const DAY_MINUTES = 24 * 60;

export type Point = { x: number; y: number };

export function pointAt(minutes: number, radius: number, center: number): Point {
  const angle = (minutes / DAY_MINUTES) * 2 * Math.PI;
  return { x: center + radius * Math.sin(angle), y: center - radius * Math.cos(angle) };
}

export function minutesAt({ x, y }: Point, center: number) {
  return (Math.atan2(x - center, center - y) / (2 * Math.PI)) * DAY_MINUTES;
}

export function snapMinutes(minutes: number, step: number) {
  return (Math.round(minutes / step) * step + DAY_MINUTES) % DAY_MINUTES;
}
