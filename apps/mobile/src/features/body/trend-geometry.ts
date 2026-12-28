import { daysBetween, type MetricPoint } from "@happyfit/shared";

const SMALLEST_SPAN = 2;

export type PlotArea = { width: number; height: number; inset: number };

export function plotTrend(history: MetricPoint[], { width, height, inset }: PlotArea) {
  const first = history[0];
  const last = history.at(-1);
  if (!first || !last) return [];

  const values = history.map(({ value }) => value);
  const lowest = Math.min(...values);
  const highest = Math.max(...values);
  const span = Math.max(highest - lowest, SMALLEST_SPAN);
  const top = (highest + lowest + span) / 2;
  const days = Math.max(daysBetween(first.date, last.date), 1);

  return history.map(({ date, value }) => ({
    value,
    x: inset + (daysBetween(first.date, date) / days) * (width - inset * 2),
    y: inset + ((top - value) / span) * (height - inset * 2),
  }));
}

export function linePath(points: { x: number; y: number }[]): string {
  return points.map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join("");
}
