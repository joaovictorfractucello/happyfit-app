import {
  addDays,
  metricChange,
  metricHistory,
  type BodyMeasure,
  type BodyMetric,
} from "@happyfit/shared";
import { Redirect, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { describeError } from "../../../src/features/auth/auth-api";
import { useBodyMeasures } from "../../../src/features/body/body-api";
import { MeasureSheet } from "../../../src/features/body/MeasureSheet";
import { BODY_METRICS, formatMetric, isBodyMetric } from "../../../src/features/body/metrics";
import { TrendChart } from "../../../src/features/body/TrendChart";
import { formatCalendarDay } from "../../../src/features/day/format";
import { useToday } from "../../../src/features/day/today";
import { formatDecimal } from "../../../src/features/meals/meal-draft";
import { StepButton } from "../../../src/features/onboarding/StepButton";
import { Button } from "../../../src/ui/Button";
import { SubpageScreen } from "../../../src/ui/SubpageScreen";
import { colors, fonts, radius, spacing } from "../../../src/ui/theme";

const PERIODS = [
  { label: "Mês", days: 30, name: "no último mês" },
  { label: "3 meses", days: 90, name: "nos últimos 3 meses" },
  { label: "Tudo", days: undefined, name: "desde a primeira medida" },
] as const;

type Period = (typeof PERIODS)[number];

export default function BodyMetricScreen() {
  const { metric } = useLocalSearchParams<{ metric: string }>();
  const measures = useBodyMeasures();
  if (!isBodyMetric(metric)) return <Redirect href="/progress" />;
  if (measures.data) return <MetricDetail metric={metric} measures={measures.data} />;

  return (
    <SubpageScreen title={BODY_METRICS[metric].label} backLabel="Evolução">
      {measures.isError ? (
        <>
          <Text style={styles.message}>{describeError(measures.error)}</Text>
          <Button label="Tentar de novo" onPress={() => void measures.refetch()} />
        </>
      ) : (
        <ActivityIndicator color={colors.brand} style={styles.spinner} />
      )}
    </SubpageScreen>
  );
}

function MetricDetail({ metric, measures }: { metric: BodyMetric; measures: BodyMeasure[] }) {
  const today = useToday();
  const [period, setPeriod] = useState<Period>(PERIODS[0]);
  const [measuring, setMeasuring] = useState(false);
  const { label, unit, none } = BODY_METRICS[metric];

  const all = metricHistory(measures, metric);
  const latest = all.at(-1);
  const history = metricHistory(
    measures,
    metric,
    period.days ? addDays(today, -period.days) : undefined,
  );
  const change = metricChange(history);

  return (
    <SubpageScreen
      title={label}
      backLabel="Evolução"
      overlay={
        <MeasureSheet
          open={measuring}
          date={today}
          title="Medir hoje"
          measures={measures}
          onClose={() => setMeasuring(false)}
        />
      }
    >
      <View style={styles.summary}>
        {latest ? (
          <Text style={styles.value} adjustsFontSizeToFit numberOfLines={1}>
            {formatDecimal(latest.value)}
            <Text style={styles.unit}> {unit}</Text>
          </Text>
        ) : (
          <Text style={styles.none}>{none}</Text>
        )}
        {latest ? (
          <Text style={styles.change}>
            {change === null
              ? `Medido ${latest.date === today ? "hoje" : `em ${formatCalendarDay(latest.date)}`}`
              : describeChange(change, metric, period)}
          </Text>
        ) : null}
      </View>

      <View style={styles.periods} accessibilityRole="tablist">
        {PERIODS.map((option) => {
          const selected = option === period;
          return (
            <Pressable
              key={option.label}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => setPeriod(option)}
              style={[styles.period, selected && styles.periodSelected]}
            >
              <Text style={[styles.periodLabel, selected && styles.periodLabelSelected]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {change === null ? (
        <View style={styles.invite}>
          <Text style={styles.message}>
            {all.length < 2
              ? "Com duas medidas em dias diferentes, a sua linha aparece aqui."
              : "Falta medida para comparar neste período. Tente um período maior."}
          </Text>
        </View>
      ) : (
        <TrendChart history={history} metric={metric} today={today} />
      )}

      <StepButton label="Medir hoje" onPress={() => setMeasuring(true)} />
    </SubpageScreen>
  );
}

function describeChange(change: number, metric: BodyMetric, period: Period): string {
  if (change === 0) return `Igual ${period.name}`;
  const direction = change < 0 ? "a menos" : "a mais";
  return `${formatMetric(Math.abs(change), metric)} ${direction} ${period.name}`;
}

const styles = StyleSheet.create({
  summary: { gap: 2, paddingHorizontal: 4 },
  value: {
    fontFamily: fonts.extraBold,
    fontSize: 84,
    letterSpacing: -3,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  unit: { fontFamily: fonts.bold, fontSize: 28, letterSpacing: -0.5, color: colors.textMuted },
  none: { fontFamily: fonts.extraBold, fontSize: 26, letterSpacing: -0.6, color: colors.text },
  change: { fontFamily: fonts.bold, fontSize: 18, color: colors.level },
  periods: { flexDirection: "row", gap: spacing.sm },
  period: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
  },
  periodSelected: { backgroundColor: colors.level },
  periodLabel: { fontFamily: fonts.bold, fontSize: 17, color: colors.textMuted },
  periodLabelSelected: { color: colors.background },
  invite: { minHeight: 220, justifyContent: "center", paddingHorizontal: spacing.md },
  message: {
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 25,
    textAlign: "center",
    color: colors.textMuted,
  },
  spinner: { paddingVertical: spacing.xl },
});
