import { addDays } from "@happyfit/shared";

const WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export function formatInteger(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatLiters(milliliters: number): string {
  return `${String(Math.round(milliliters / 10) / 100).replace(".", ",")} L`;
}

export function formatHoursAndMinutes(hours: number): string {
  const totalMinutes = Math.round(hours * 60);
  return `${Math.floor(totalMinutes / 60)}h${String(totalMinutes % 60).padStart(2, "0")}`;
}

export function formatHours(hours: number): string {
  return formatHoursAndMinutes(hours).replace(/00$/, "");
}

export function formatTimeOfDay(minutes: number): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

export function formatClock(isoDate: string): string {
  const date = new Date(isoDate);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function parseDate(date: string) {
  const [year = 1970, month = 1, day = 1] = date.split("-").map(Number);
  return { year, month, day, weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay() };
}

export function formatCalendarDay(date: string): string {
  const { month, day } = parseDate(date);
  return `${day} de ${MONTHS[month - 1] ?? ""}`;
}

export function formatDateRange(from: string, to: string): string {
  const start = parseDate(from);
  const sameMonth = start.month === parseDate(to).month;
  return `${sameMonth ? start.day : formatCalendarDay(from)} a ${formatCalendarDay(to)}`;
}

export function describeDay(date: string, today: string) {
  const weekdayName = WEEKDAYS[parseDate(date).weekday] ?? "";
  const calendar = formatCalendarDay(date);
  if (date === today) return { title: "Hoje", subtitle: `${weekdayName}, ${calendar}` };
  if (date === addDays(today, -1))
    return { title: "Ontem", subtitle: `${weekdayName}, ${calendar}` };
  return { title: weekdayName.charAt(0).toUpperCase() + weekdayName.slice(1), subtitle: calendar };
}
