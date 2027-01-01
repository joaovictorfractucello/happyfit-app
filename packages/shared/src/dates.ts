import { z } from "zod";

export const REFERENCE_TIME_ZONE = "America/Sao_Paulo";
export const DIARY_DAYS_BACK = 7;
export const DIARY_DAYS_AHEAD = 1;
export const MAX_PERIOD_DAYS = 366;

const DAY_MS = 86_400_000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseDay(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

export function isCalendarDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const time = parseDay(value);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
}

export const dateField = z.string().refine(isCalendarDate);

export function todayInReferenceZone(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: REFERENCE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export type Clock = { date: string; minutes: number };

export function referenceClock(now: Date = new Date()): Clock {
  const [hours = 0, minutes = 0] = new Intl.DateTimeFormat("en-GB", {
    timeZone: REFERENCE_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(now)
    .split(":")
    .map(Number);
  return { date: todayInReferenceZone(now), minutes: hours * 60 + minutes };
}

export function hasTimeArrived(date: string, minutes: number, clock: Clock): boolean {
  return date < clock.date || (date === clock.date && minutes <= clock.minutes);
}

export function addDays(date: string, days: number): string {
  return new Date(parseDay(date) + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseDay(to) - parseDay(from)) / DAY_MS);
}

export function startOfWeek(date: string): string {
  const daysSinceMonday = (new Date(parseDay(date)).getUTCDay() + 6) % 7;
  return addDays(date, -daysSinceMonday);
}

export function isInDiaryEditWindow(date: string, now: Date = new Date()): boolean {
  const today = todayInReferenceZone(now);
  return date >= addDays(today, -DIARY_DAYS_BACK) && date <= addDays(today, DIARY_DAYS_AHEAD);
}

export const periodSchema = z
  .strictObject({ from: dateField, to: dateField })
  .refine(({ from, to }) => from <= to && daysBetween(from, to) < MAX_PERIOD_DAYS);

export type Period = z.infer<typeof periodSchema>;

export function parseDayMonthYear(text: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const isoDate = `${match[3]}-${match[2]}-${match[1]}`;
  return isCalendarDate(isoDate) ? isoDate : null;
}

export function ageOn(birthDate: string, today: string): number {
  const [birthYear = 0, birthMonth = 0, birthDay = 0] = birthDate.split("-").map(Number);
  const [year = 0, month = 0, day = 0] = today.split("-").map(Number);
  const hadBirthday = month > birthMonth || (month === birthMonth && day >= birthDay);
  return year - birthYear - (hadBirthday ? 0 : 1);
}

export function maskTimeOfDay(text: string): string {
  const digits = text.replace(/\D/g, "").slice(0, 4);
  return [digits.slice(0, 2), digits.slice(2)].filter(Boolean).join(":");
}

export function parseTimeOfDay(text: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}
