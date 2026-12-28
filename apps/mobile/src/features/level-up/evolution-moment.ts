import { encoreAfter, PEAK_PULSE_MS, type Pulse } from "../../ui/vibrate";
import { ramp } from "../hatch/timeline";

export const WHITE_AT = 900;
export const HUSH_AT = 4200;
export const REVEAL_AT = 4550;
export const NAMED_AT = 5200;
export const EVOLUTION_END = 60_000;

const FIRST_GAP = 460;
const GAP_SHRINK = 0.87;
const SHORTEST_GAP = 90;
const LONGEST_TICK_MS = 30;
const SHORTEST_TICK_MS = 12;

export const SWAPS_AT = swapTimes();

function swapTimes() {
  const times: number[] = [];
  let gap = FIRST_GAP;
  for (let at = WHITE_AT + gap; at < HUSH_AT; at += gap) {
    times.push(at);
    gap = Math.max(gap * GAP_SHRINK, SHORTEST_GAP);
  }
  return times;
}

export const EVOLUTION_PULSES: Pulse[] = [
  ...SWAPS_AT.map((at) => ({
    at,
    ms: Math.round(
      SHORTEST_TICK_MS +
        (LONGEST_TICK_MS - SHORTEST_TICK_MS) * ((at - WHITE_AT) / (HUSH_AT - WHITE_AT)),
    ),
  })),
  { at: REVEAL_AT, ms: PEAK_PULSE_MS },
  encoreAfter(REVEAL_AT),
];

export function swapAt(time: number) {
  "worklet";
  let swaps = 0;
  let since = WHITE_AT;
  for (const at of SWAPS_AT) {
    if (time < at) break;
    swaps += 1;
    since = at;
  }
  const showsNew = time >= REVEAL_AT || swaps % 2 === 1;
  return { showsNew, age: time - since };
}

export function hushAt(time: number) {
  "worklet";
  return time < REVEAL_AT ? ramp(time, HUSH_AT, REVEAL_AT - HUSH_AT) : 0;
}

export function tensionAt(time: number) {
  "worklet";
  return time < REVEAL_AT ? ramp(time, 0, HUSH_AT) : 0;
}
