import { clamp, settle, share, VICTORY } from "./victory-moment";

export const CAMP_START = 0.6;
export const CAMP_LOOP_MS = 60_000;
export const COUNT_MS = 600;

const KINDLED_UNTIL = 0.95;
const FIRST_SCALE = 0.28;
const KINDLED_SCALE = 0.44;
const HELD_BREATH_SCALE = 0.24;

export function fireScale(moment: number) {
  "worklet";
  if (moment < VICTORY.burst) {
    const kindled =
      FIRST_SCALE + (KINDLED_SCALE - FIRST_SCALE) * share(moment, CAMP_START, KINDLED_UNTIL);
    const heldBreath = share(moment, KINDLED_UNTIL, VICTORY.burst) ** 2;
    return kindled + (HELD_BREATH_SCALE - kindled) * heldBreath;
  }
  const age = moment - VICTORY.burst;
  const flare = 0.24 * Math.sin(Math.PI * clamp(age / 0.5));
  return HELD_BREATH_SCALE + (1 - HELD_BREATH_SCALE) * settle(age) + flare;
}

export function loop(clock: number, turnsPerLoop: number, offset = 0) {
  "worklet";
  return (clock * turnsPerLoop + offset) % 1;
}

export function wave(clock: number, turnsPerLoop: number, offset = 0) {
  "worklet";
  return Math.sin((clock * turnsPerLoop + offset) * Math.PI * 2);
}
