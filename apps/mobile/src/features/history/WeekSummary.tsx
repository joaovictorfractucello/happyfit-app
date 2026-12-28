import { addDays, isKcalOnTarget, startOfWeek } from "@happyfit/shared";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "../../ui/Button";
import { colors, fonts, spacing } from "../../ui/theme";
import { describeError } from "../auth/auth-api";
import { useRecordedDays } from "../day/day-api";
import { formatDateRange } from "../day/format";
import { Stroke } from "../home/HomeIcons";
import { Guide } from "../onboarding/Guide";
import { WeekBars } from "./WeekBars";

const WEEK_DAYS = 7;
const PENGUIN_HEIGHT = 136;

type WeekSummaryProps = { today: string; onOpenDay: (date: string) => void };

export function WeekSummary({ today, onOpenDay }: WeekSummaryProps) {
  const [weeksBack, setWeeksBack] = useState(0);
  const monday = addDays(startOfWeek(today), -weeksBack * WEEK_DAYS);
  const sunday = addDays(monday, WEEK_DAYS - 1);
  const recorded = useRecordedDays(monday, sunday);
  const daysOnTarget = recorded.data?.filter((day) =>
    isKcalOnTarget(day.kcal, day.kcalGoal),
  ).length;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title} accessibilityRole="header">
            Sua semana
          </Text>
          <Text style={styles.range}>{formatDateRange(monday, sunday)}</Text>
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
        <>
          <View style={styles.result}>
            <View
              style={styles.resultText}
              accessible
              accessibilityLabel={
                daysOnTarget === undefined
                  ? "Carregando"
                  : `${daysOnTarget} de ${WEEK_DAYS} dias na meta de calorias`
              }
            >
              <Text style={styles.count}>
                {daysOnTarget ?? "–"}
                <Text style={styles.countOf}> de {WEEK_DAYS} dias</Text>
              </Text>
              <Text style={styles.countNote}>na meta de calorias</Text>
            </View>
            <Guide pose={daysOnTarget ? "celebrating" : "waving"} height={PENGUIN_HEIGHT} />
          </View>
          <WeekBars
            dates={Array.from({ length: WEEK_DAYS }, (_, index) => addDays(monday, index))}
            today={today}
            days={recorded.data}
            onOpenDay={onOpenDay}
          />
        </>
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
      <Stroke name={direction} color={colors.text} size={24} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  header: { flexDirection: "row", alignItems: "center", paddingLeft: 4 },
  headerText: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.extraBold, fontSize: 28, color: colors.text, letterSpacing: -0.8 },
  range: { fontFamily: fonts.medium, fontSize: 16, color: colors.textMuted },
  weekButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  disabled: { opacity: 0.25 },
  pressed: { opacity: 0.6 },
  result: { flexDirection: "row", alignItems: "center", paddingHorizontal: 4 },
  resultText: { flex: 1 },
  count: {
    fontFamily: fonts.extraBold,
    fontSize: 64,
    lineHeight: 72,
    letterSpacing: -2,
    color: colors.food,
    fontVariant: ["tabular-nums"],
  },
  countOf: { fontFamily: fonts.bold, fontSize: 22, letterSpacing: -0.4, color: colors.text },
  countNote: { fontFamily: fonts.medium, fontSize: 17, color: colors.textMuted },
  problem: { gap: spacing.md, paddingVertical: spacing.lg },
  problemText: { fontFamily: fonts.medium, fontSize: 16, color: colors.text, textAlign: "center" },
});
