import { isCalendarDate, isInDiaryEditWindow } from "@happyfit/shared";
import { useLocalSearchParams } from "expo-router";
import { describeDay } from "./format";
import { useToday } from "./today";

export function usePastDay() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const today = useToday();
  if (!date || !isCalendarDate(date) || date >= today) return null;
  return { date, ...describeDay(date, today), editable: isInDiaryEditWindow(date) };
}
