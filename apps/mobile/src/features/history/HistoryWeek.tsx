import { addDays, isInDiaryEditWindow } from "@happyfit/shared";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "../../ui/Button";
import { Meter } from "../../ui/Meter";
import { colors, fonts, spacing } from "../../ui/theme";
import { describeError } from "../auth/auth-api";
import { useRecordedDays, type RecordedDay } from "../day/day-api";
import { describeDay, formatDateRange, formatInteger, formatLiters } from "../day/format";
import { Stroke } from "../home/HomeIcons";

const WEEK_DAYS = 7;

type HistoryWeekProps = { today: string; onOpenDay: (date: string) => void };

export function HistoryWeek({ today, onOpenDay }: HistoryWeekProps) {
  const [weeksBack, setWeeksBack] = useState(0);
  const to = addDays(today, -1 - weeksBack * WEEK_DAYS);
  const from = addDays(to, 1 - WEEK_DAYS);
  const recorded = useRecordedDays(from, to);
  const dates = Array.from({ length: WEEK_DAYS }, (_, index) => addDays(to, -index));

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{weeksBack === 0 ? "Últimos 7 dias" : "Histórico"}</Text>
          <Text style={styles.range}>{formatDateRange(from, to)}</Text>
        </View>
        <WeekButton direction="previous" onPress={() => setWeeksBack(weeksBack + 1)} />
        <WeekButton
          direction="next"
          onPress={weeksBack > 0 ? () => setWeeksBack(weeksBack - 1) : undefined}
        />
      </View>

      {recorded.isError ? (
        <View style={styles.problem}>
          <Text style={styles.problemText}>{describeError(recorded.error)}</Text>
          <Button label="Tentar de novo" onPress={() => void recorded.refetch()} />
        </View>
      ) : (
        dates.map((date, index) => (
          <DayRow
            key={date}
            date={date}
            today={today}
            first={index === 0}
            loading={recorded.isPending}
            record={recorded.data?.find((day) => day.date === date)}
            onPress={() => onOpenDay(date)}
          />
        ))
      )}
    </View>
  );
}

type WeekButtonProps = { direction: "previous" | "next"; onPress?: () => void };

function WeekButton({ direction, onPress }: WeekButtonProps) {
  const disabled = !onPress;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction === "previous" ? "Semana anterior" : "Semana seguinte"}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.weekButton,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Stroke name={direction} color={colors.text} size={20} />
    </Pressable>
  );
}

type DayRowProps = {
  date: string;
  today: string;
  first: boolean;
  loading: boolean;
  record?: RecordedDay;
  onPress: () => void;
};

function DayRow({ date, today, first, loading, record, onPress }: DayRowProps) {
  const { title, subtitle } = describeDay(date, today);
  const invitesRecord = !loading && !record && isInDiaryEditWindow(date);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}. ${loading ? "Carregando" : summarize(record)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, !first && styles.divided, pressed && styles.pressed]}
    >
      <View style={styles.rowText}>
        <View style={styles.rowTitle}>
          <Text style={styles.dayName}>{title}</Text>
          <Text style={styles.dayDate} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <Text style={styles.summary}>{loading ? " " : summarize(record)}</Text>
        {record ? (
          <Meter progress={record.kcal / record.kcalGoal} color={colors.food} height={6} />
        ) : null}
      </View>
      {invitesRecord ? <Text style={styles.invite}>Anotar</Text> : null}
      <Stroke name="next" color={invitesRecord ? colors.brand : colors.textMuted} size={18} />
    </Pressable>
  );
}

function summarize(record?: RecordedDay): string {
  if (!record) return "Nada anotado";
  const calories = `${formatInteger(record.kcal)} de ${formatInteger(record.kcalGoal)} kcal`;
  return `${calories} · ${formatLiters(record.waterMl)} de água`;
}

const styles = StyleSheet.create({
  section: { gap: 4 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 4 },
  headerText: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.bold, fontSize: 18, color: colors.text, letterSpacing: -0.3 },
  range: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  weekButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  disabled: { opacity: 0.25 },
  pressed: { opacity: 0.6 },
  row: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 4,
    paddingVertical: 12,
  },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  rowText: { flex: 1, gap: 5 },
  rowTitle: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  dayName: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  dayDate: { flex: 1, fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
  summary: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  invite: { fontFamily: fonts.bold, fontSize: 14, color: colors.brand },
  problem: { gap: spacing.md, paddingVertical: spacing.lg },
  problemText: { fontFamily: fonts.medium, fontSize: 16, color: colors.text, textAlign: "center" },
});
