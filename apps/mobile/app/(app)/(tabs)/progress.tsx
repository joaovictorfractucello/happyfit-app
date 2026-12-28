import { addDays } from "@happyfit/shared";
import { useRouter } from "expo-router";
import { useLayoutEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { describeError } from "../../../src/features/auth/auth-api";
import { useBodyMeasures } from "../../../src/features/body/body-api";
import { MeasureSheet } from "../../../src/features/body/MeasureSheet";
import { MetricRow } from "../../../src/features/body/MetricRow";
import { METRIC_KEYS } from "../../../src/features/body/metrics";
import { useToday } from "../../../src/features/day/today";
import { WeekSummary } from "../../../src/features/history/WeekSummary";
import { StepButton } from "../../../src/features/onboarding/StepButton";
import { Button } from "../../../src/ui/Button";
import { SnowBackdrop } from "../../../src/ui/SnowBackdrop";
import { colors, fonts, spacing } from "../../../src/ui/theme";
import { useHideTabDock } from "../../../src/ui/useHideTabDock";

const SMALL_LINE_DAYS = 90;

export default function ProgressScreen() {
  const router = useRouter();
  const today = useToday();
  const measures = useBodyMeasures();
  const [measuring, setMeasuring] = useState(false);

  const hideTabDock = useHideTabDock();
  useLayoutEffect(() => hideTabDock(measuring), [hideTabDock, measuring]);

  function openDay(date: string) {
    if (date === today) router.navigate("/");
    else router.push({ pathname: "/day/[date]", params: { date } });
  }

  return (
    <View style={styles.root}>
      <SnowBackdrop />
      <SafeAreaView edges={["top"]} style={styles.root}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <WeekSummary today={today} onOpenDay={openDay} />
          {measures.data ? (
            <>
              <View>
                {METRIC_KEYS.map((metric) => (
                  <MetricRow
                    key={metric}
                    metric={metric}
                    measures={measures.data}
                    since={addDays(today, -SMALL_LINE_DAYS)}
                    onPress={() => router.push({ pathname: "/body/[metric]", params: { metric } })}
                  />
                ))}
              </View>
              <StepButton label="Medir hoje" onPress={() => setMeasuring(true)} />
            </>
          ) : measures.isError ? (
            <>
              <Text style={styles.problem}>{describeError(measures.error)}</Text>
              <Button label="Tentar de novo" onPress={() => void measures.refetch()} />
            </>
          ) : (
            <ActivityIndicator color={colors.brand} />
          )}
        </ScrollView>
      </SafeAreaView>
      {measures.data ? (
        <MeasureSheet
          open={measuring}
          date={today}
          title="Medir hoje"
          measures={measures.data}
          onClose={() => setMeasuring(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg - 4,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  problem: { fontFamily: fonts.medium, fontSize: 16, color: colors.text, textAlign: "center" },
});
