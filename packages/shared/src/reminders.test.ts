import { describe, expect, it } from "vitest";
import {
  MAX_REMINDERS_PER_DAY,
  REMINDER_KINDS,
  planReminders,
  type Reminder,
  type ReminderDay,
  type ReminderKind,
  type ReminderSwitches,
} from "./reminders";

const at = (hour: number, minute = 0, day = 10) => new Date(2027, 0, day, hour, minute);
const EARLY = at(7);

const allOn = Object.fromEntries(REMINDER_KINDS.map((kind) => [kind, true])) as ReminderSwitches;
const without = (...kinds: ReminderKind[]): ReminderSwitches => ({
  ...allOn,
  ...Object.fromEntries(kinds.map((kind) => [kind, false])),
});

const finishedDay: ReminderDay = {
  nightRecorded: true,
  mealTimes: [at(12, 30), at(19)],
  waterMl: 2000,
  waterGoalMl: 2000,
};

const clock = ({ kind, at: time }: Reminder) =>
  `${kind} ${time.getHours()}:${String(time.getMinutes()).padStart(2, "0")}`;

function planToday(changes: Partial<ReminderDay>, enabled = allOn, now = EARLY) {
  return planReminders({ now, day: { ...finishedDay, ...changes }, enabled })
    .filter((reminder) => reminder.at.getDate() === now.getDate())
    .map(clock);
}

describe("planReminders today", () => {
  it("stays quiet when everything is recorded", () => {
    expect(planToday({})).toEqual([]);
  });

  it("asks for the night only while it is missing", () => {
    expect(planToday({ nightRecorded: false })).toEqual(["sleep 9:30"]);
  });

  it("asks for lunch unless a plate was saved from 10:30 on", () => {
    expect(planToday({ mealTimes: [at(10, 29)] })).toContain("meal 13:30");
    expect(planToday({ mealTimes: [at(10, 30)] })).not.toContain("meal 13:30");
  });

  it("asks for dinner unless a plate was saved from 17:30 on", () => {
    expect(planToday({ mealTimes: [at(12), at(17, 29)] })).toEqual(["meal 20:30"]);
    expect(planToday({ mealTimes: [at(12), at(17, 30)] })).toEqual([]);
  });

  it("reminds of water only below half of the goal", () => {
    expect(planToday({ waterMl: 999 })).toEqual(["water 16:00"]);
    expect(planToday({ waterMl: 1000 })).toEqual([]);
  });

  it("says almost there from 80% of the water until the goal", () => {
    expect(planToday({ waterMl: 1599 })).toEqual([]);
    expect(planToday({ waterMl: 1600 })).toEqual(["almostThere 20:30"]);
    expect(planToday({ waterMl: 1999 })).toEqual(["almostThere 20:30"]);
  });

  it("sends a single evening reminder, with almost there before dinner", () => {
    const noDinner = { waterMl: 1800, mealTimes: [at(12)] };
    expect(planToday(noDinner)).toEqual(["almostThere 20:30"]);
    expect(planToday(noDinner, without("almostThere"))).toEqual(["meal 20:30"]);
  });

  it("drops water when the day would pass the limit", () => {
    const empty = { nightRecorded: false, mealTimes: [], waterMl: 0 };
    expect(planToday(empty)).toEqual(["sleep 9:30", "meal 13:30", "meal 20:30"]);
    expect(planToday(empty)).toHaveLength(MAX_REMINDERS_PER_DAY);
    expect(planToday(empty, without("sleep"))).toEqual(["meal 13:30", "water 16:00", "meal 20:30"]);
  });

  it("skips the times that have already passed", () => {
    const empty = { nightRecorded: false, mealTimes: [], waterMl: 0 };
    expect(planToday(empty, allOn, at(13, 30))).toEqual(["meal 20:30"]);
  });
});

describe("planReminders for who does not come back", () => {
  const plan = (now: Date, enabled = allOn) =>
    planReminders({ now, day: finishedDay, enabled }).map(
      (reminder) => `${reminder.at.getMonth() + 1}/${reminder.at.getDate()} ${clock(reminder)}`,
    );

  it("reminds of a whole day, then only misses the person on days 2 and 5", () => {
    expect(plan(at(21))).toEqual([
      "1/11 sleep 9:30",
      "1/11 meal 13:30",
      "1/11 meal 20:30",
      "1/12 missYou 19:00",
      "1/15 missYou 19:00",
    ]);
  });

  it("crosses the end of the month", () => {
    expect(plan(at(21, 0, 30), without("sleep", "meal", "water"))).toEqual([
      "2/1 missYou 19:00",
      "2/4 missYou 19:00",
    ]);
  });

  it("schedules nothing when every kind is off", () => {
    expect(plan(EARLY, without(...REMINDER_KINDS))).toEqual([]);
  });
});

describe("reminder texts", () => {
  const plan = (now: Date) =>
    planReminders({ now, day: { ...finishedDay, mealTimes: [] }, enabled: allOn });

  it("does not repeat the plate text on the same day nor on the next one", () => {
    const plates = plan(EARLY).filter(({ kind }) => kind === "meal");
    expect(plates[0]?.title).not.toBe(plates[1]?.title);
    expect(plates[0]?.title).not.toBe(plates[2]?.title);
  });

  it("changes the body between the two times it misses the person", () => {
    const [first, second] = plan(EARLY).filter(({ kind }) => kind === "missYou");
    expect(first?.title).toBe("Seu pinguim sente sua falta");
    expect(first?.body).not.toBe(second?.body);
  });
});
