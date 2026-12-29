import { XP_PER_GOAL } from "./levels";

export const REMINDER_KINDS = ["sleep", "meal", "water", "almostThere", "missYou"] as const;
export const MAX_REMINDERS_PER_DAY = 3;
export const LATE_WATER_SHARE = 0.5;
export const ALMOST_THERE_WATER_SHARE = 0.8;

export type ReminderKind = (typeof REMINDER_KINDS)[number];
export type ReminderSwitches = Record<ReminderKind, boolean>;
export type ReminderText = { title: string; body: string };
export type Reminder = ReminderText & { kind: ReminderKind; at: Date };

export type ReminderDay = {
  nightRecorded: boolean;
  mealTimes: Date[];
  waterMl: number;
  waterGoalMl: number;
};

type ClockTime = { hour: number; minute: number };
type Slot = { kind: ReminderKind; time: ClockTime };

const SLEEP_TIME = { hour: 9, minute: 30 };
const LUNCH_STARTS = { hour: 10, minute: 30 };
const LUNCH_TIME = { hour: 13, minute: 30 };
const WATER_TIME = { hour: 16, minute: 0 };
const DINNER_STARTS = { hour: 17, minute: 30 };
const EVENING_TIME = { hour: 20, minute: 30 };
const MISS_YOU_TIME = { hour: 19, minute: 0 };

const DAY_MS = 86_400_000;
const UNOPENED_DAY: ReminderDay = {
  nightRecorded: false,
  mealTimes: [],
  waterMl: 0,
  waterGoalMl: 1,
};

const MISS_YOU_TITLE = "Seu pinguim sente sua falta";
const FIRST_MISS_YOU = { title: MISS_YOU_TITLE, body: "Passa aqui para dar um oi." };
const LAST_MISS_YOU = { title: MISS_YOU_TITLE, body: "Ele guardou seu lugar no gelo." };
const MISS_YOU_BY_DAYS_AWAY = [
  { daysAway: 2, text: FIRST_MISS_YOU },
  { daysAway: 5, text: LAST_MISS_YOU },
];

const TEXTS: Record<ReminderKind, readonly [ReminderText, ...ReminderText[]]> = {
  sleep: [
    { title: "Bom dia! Dormiu bem?", body: "Me conta como foi sua noite." },
    { title: "Psiu, acordou?", body: "Quero saber quantas horas você dormiu." },
    { title: "Eu sonhei com peixe", body: "E você, dormiu bem? Anota aqui." },
  ],
  meal: [
    { title: "Que cheiro bom...", body: "Me mostra o prato?" },
    { title: "O que tem de bom aí?", body: "Tira uma foto que eu calculo." },
    { title: "Aqui foi peixe de novo", body: "E o seu prato, qual foi?" },
  ],
  water: [
    { title: "Glub glub", body: "Seu pinguim está de olho no seu copo." },
    { title: "Hora do gole", body: "Um copo agora e a gente segue." },
    { title: "Aqui tem gelo de sobra", body: "Só falta a sua água." },
  ],
  almostThere: [
    {
      title: "Quase lá!",
      body: `Falta pouca água para a meta. Tem ${XP_PER_GOAL} XP esperando.`,
    },
    { title: "Falta pouquinho", body: "Mais um pouco de água e a meta é sua." },
    { title: "Já estou na boia", body: "Bate a meta de água e vem comemorar comigo." },
  ],
  missYou: [FIRST_MISS_YOU, LAST_MISS_YOU],
};

function onDay(now: Date, daysAhead: number, { hour, minute }: ClockTime): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead, hour, minute);
}

export function dailyReminderText(kind: ReminderKind, date: Date, turn = 0): ReminderText {
  const texts = TEXTS[kind];
  const dayNumber = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
  return texts[(dayNumber + turn) % texts.length] ?? texts[0];
}

function eveningKind(
  day: ReminderDay,
  dinnerStarts: Date,
  enabled: ReminderSwitches,
): ReminderKind | null {
  const almostThere =
    day.waterMl >= day.waterGoalMl * ALMOST_THERE_WATER_SHARE && day.waterMl < day.waterGoalMl;
  if (almostThere && enabled.almostThere) return "almostThere";
  const dined = day.mealTimes.some((time) => time >= dinnerStarts);
  return dined ? null : "meal";
}

function planDay(
  now: Date,
  daysAhead: number,
  day: ReminderDay,
  enabled: ReminderSwitches,
): Reminder[] {
  const lunchStarts = onDay(now, daysAhead, LUNCH_STARTS);
  const lunched = day.mealTimes.some((time) => time >= lunchStarts);
  const evening = eveningKind(day, onDay(now, daysAhead, DINNER_STARTS), enabled);

  const slots: Slot[] = [];
  if (!day.nightRecorded) slots.push({ kind: "sleep", time: SLEEP_TIME });
  if (!lunched) slots.push({ kind: "meal", time: LUNCH_TIME });
  if (day.waterMl < day.waterGoalMl * LATE_WATER_SHARE) {
    slots.push({ kind: "water", time: WATER_TIME });
  }
  if (evening) slots.push({ kind: evening, time: EVENING_TIME });

  const wanted = slots.filter(({ kind }) => enabled[kind]);
  const kept =
    wanted.length > MAX_REMINDERS_PER_DAY ? wanted.filter(({ kind }) => kind !== "water") : wanted;
  return kept.map(({ kind, time }) => {
    const at = onDay(now, daysAhead, time);
    return { kind, at, ...dailyReminderText(kind, at, time === EVENING_TIME ? 1 : 0) };
  });
}

type PlanInput = { now: Date; day: ReminderDay; enabled: ReminderSwitches };

export function planReminders({ now, day, enabled }: PlanInput): Reminder[] {
  const missYou = MISS_YOU_BY_DAYS_AWAY.map(({ daysAway, text }) => ({
    kind: "missYou" as const,
    at: onDay(now, daysAway, MISS_YOU_TIME),
    ...text,
  }));
  return [
    ...planDay(now, 0, day, enabled),
    ...planDay(now, 1, UNOPENED_DAY, enabled),
    ...(enabled.missYou ? missYou : []),
  ].filter(({ at }) => at > now);
}
