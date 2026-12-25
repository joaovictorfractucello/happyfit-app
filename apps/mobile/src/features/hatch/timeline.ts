export const CLOCK_MS = 3_600_000;
export const SHAKE_STEP_MS = 54;
export const BREAK_AT = 700;
export const NOT_YET = Number.MAX_SAFE_INTEGER;
export const HEARTBEATS_AT = [560, 1060, 1460, 1780, 2040, 2240];

const RECOIL_MS = 560;

export function ramp(time: number, startsAt: number, lasts: number) {
  "worklet";
  return Math.min(1, Math.max(0, (time - startsAt) / lasts));
}

export function easeOut(progress: number) {
  "worklet";
  return 1 - (1 - progress) ** 3;
}

export function hop(time: number, startsAt: number, lasts: number) {
  "worklet";
  return Math.sin(ramp(time, startsAt, lasts) * Math.PI);
}

export function afterglow(time: number, startsAt: number, lasts: number) {
  "worklet";
  return time < startsAt ? 0 : (1 - ramp(time, startsAt, lasts)) ** 2;
}

export function springIn(time: number, startsAt: number) {
  "worklet";
  if (time < startsAt) return 0;
  const seconds = (time - startsAt) / 1000;
  if (seconds > 1.5) return 1;
  return (
    1 - Math.exp(-5.5 * seconds) * (Math.cos(12.2 * seconds) + 0.45 * Math.sin(12.2 * seconds))
  );
}

export function recoil(time: number, hitAt: number) {
  "worklet";
  const elapsed = (time - hitAt) / RECOIL_MS;
  if (elapsed < 0 || elapsed > 1.5) return 0;
  return Math.exp(-3.2 * elapsed) * Math.sin(elapsed * Math.PI * 4);
}

export function layerVisibility(level: number, index: number, isTop: boolean) {
  "worklet";
  const entered = index === 0 ? 1 : ramp(level, index - 1, 0.6);
  return isTop ? entered : entered * (1 - ramp(level, index + 0.4, 0.6));
}

export function climbedLevel(time: number, climbsAt: number[]) {
  "worklet";
  let level = 0;
  for (const climbAt of climbsAt) level += ramp(time, climbAt, 260);
  return level;
}
