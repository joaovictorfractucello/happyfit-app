import type { Day, RecordedDay } from "./day-api";
import type { SleepTimes } from "./SleepDial";

export const USUAL_TIMES: SleepTimes = { bedMinutes: 23 * 60, wakeMinutes: 7 * 60 };

export function savedTimes(night: Day | RecordedDay | undefined): SleepTimes | undefined {
  if (night?.bedMinutes == null || night.wakeMinutes == null) return undefined;
  return { bedMinutes: night.bedMinutes, wakeMinutes: night.wakeMinutes };
}

export function sameTimes(first: SleepTimes | undefined, second: SleepTimes) {
  return first?.bedMinutes === second.bedMinutes && first.wakeMinutes === second.wakeMinutes;
}
