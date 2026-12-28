import { share, VICTORY } from "../day/victory-moment";

export const LAUNCH_START = 0.6;
export const LAUNCH_LOOP_MS = 60_000;
export const TRAVEL_BY_BURST = 475;

const LAUNCH_SECONDS = VICTORY.burst - LAUNCH_START;

export function easeInOut(progress: number) {
  "worklet";
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2;
}

export function thrust(moment: number) {
  "worklet";
  return share(moment, LAUNCH_START, VICTORY.burst);
}

export function shock(moment: number, fade: number) {
  "worklet";
  const age = moment - VICTORY.burst;
  return age <= 0 ? 0 : Math.exp(-fade * age);
}

export function climb(moment: number) {
  "worklet";
  return easeInOut(share(moment, 0.68, 1.55));
}

export function inSpace(moment: number) {
  "worklet";
  return share(moment, 1.15, 1.6);
}

export function travelled(moment: number) {
  "worklet";
  if (moment < VICTORY.burst) {
    const seconds = thrust(moment) * LAUNCH_SECONDS;
    return 500 * seconds + 900 * seconds ** 2;
  }
  return TRAVEL_BY_BURST + 420 * (1 - shock(moment, 2.6));
}
