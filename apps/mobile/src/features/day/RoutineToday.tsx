import { useIsFocused } from "expo-router";
import { useState, type ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text, View, type LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../../ui/Button";
import { colors, fonts, spacing } from "../../ui/theme";
import { describeError } from "../auth/auth-api";
import { useDay, useUpdateDay } from "./day-api";
import { DrinkButtons } from "./DrinkButtons";
import { useWaterXpBeforeToday } from "./WaterReward";
import { WaterScene } from "./WaterScene";

type RoutineTodayProps = { date: string; active: boolean; switcher: ReactNode };

export function RoutineToday({ date, active, switcher }: RoutineTodayProps) {
  const insets = useSafeAreaInsets();
  const day = useDay(date);
  const updateDay = useUpdateDay(date);
  const focused = useIsFocused();
  const [height, setHeight] = useState(0);
  const [headerBottom, setHeaderBottom] = useState(0);
  const [footerTop, setFooterTop] = useState(0);
  const [drinks, setDrinks] = useState(0);
  const xpBefore = useWaterXpBeforeToday(day.data);

  const goal = day.data?.goals.waterMl ?? 0;
  const progress = day.data ? Math.min(day.data.waterMl / goal, 1) : 0;
  const missingMl = day.data ? Math.max(goal - day.data.waterMl, 0) : 0;
  const measured = height > 0 && headerBottom > 0 && footerTop > 0;

  const measure = (save: (value: number) => void, pick: "top" | "bottom") => {
    return ({ nativeEvent: { layout } }: LayoutChangeEvent) =>
      save(pick === "top" ? layout.y : layout.y + layout.height);
  };

  return (
    <View style={styles.root} onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}>
      {day.data && active && focused && measured ? (
        <WaterScene
          progress={progress}
          height={height}
          top={headerBottom}
          bottom={footerTop}
          reactionKey={drinks}
          waterMl={day.data.waterMl}
          missingMl={missingMl}
          xpBefore={xpBefore}
        />
      ) : null}

      <View style={[styles.content, { paddingTop: insets.top }]}>
        <View style={styles.header} onLayout={measure(setHeaderBottom, "bottom")}>
          {switcher}
        </View>

        {day.data ? (
          <View style={styles.footer} onLayout={measure(setFooterTop, "top")}>
            {updateDay.isError ? (
              <Text style={styles.saveError} accessibilityLiveRegion="polite">
                {describeError(updateDay.error)}
              </Text>
            ) : null}
            <DrinkButtons
              day={day.data}
              onChange={(changes) => updateDay.mutate(changes)}
              onDrink={() => setDrinks((count) => count + 1)}
            />
          </View>
        ) : day.isError ? (
          <View style={styles.status}>
            <Text style={styles.problem}>{describeError(day.error)}</Text>
            <Button label="Tentar de novo" onPress={() => void day.refetch()} />
          </View>
        ) : (
          <ActivityIndicator color={colors.brand} style={styles.status} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden", backgroundColor: colors.background },
  content: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg - 4,
  },
  header: { paddingTop: spacing.md },
  footer: { gap: spacing.sm, paddingBottom: spacing.md },
  status: { flex: 1, justifyContent: "center", gap: spacing.md },
  problem: { fontFamily: fonts.medium, fontSize: 16, color: colors.text, textAlign: "center" },
  saveError: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    textAlign: "center",
    color: colors.danger,
  },
});
