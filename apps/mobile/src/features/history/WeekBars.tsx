import { isKcalOnTarget } from "@happyfit/shared";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Line } from "react-native-svg";
import { colors, fonts } from "../../ui/theme";
import type { RecordedDay } from "../day/day-api";
import { describeDay, formatInteger } from "../day/format";

const PLOT_HEIGHT = 176;
const TALLEST_SHARE = 1.3;
const GOAL_HEIGHT = PLOT_HEIGHT / TALLEST_SHARE;
const EMPTY_HEIGHT = 6;
const SMALLEST_HEIGHT = 12;
const WEEKDAY_LETTERS = ["S", "T", "Q", "Q", "S", "S", "D"];
const GROW = { duration: 500, easing: Easing.out(Easing.cubic) };

type WeekBarsProps = {
  dates: string[];
  today: string;
  days?: RecordedDay[];
  onOpenDay: (date: string) => void;
};

export function WeekBars({ dates, today, days, onOpenDay }: WeekBarsProps) {
  return (
    <View style={styles.chart}>
      <View style={styles.bars}>
        {dates.map((date, index) => (
          <DayBar
            key={index}
            letter={WEEKDAY_LETTERS[index] ?? ""}
            date={date}
            today={today}
            day={days?.find((recorded) => recorded.date === date)}
            onPress={() => onOpenDay(date)}
          />
        ))}
        <View style={styles.goalLine} pointerEvents="none">
          <Svg width="100%" height={2} accessibilityElementsHidden>
            <Line
              x1="0"
              y1="1"
              x2="100%"
              y2="1"
              stroke={colors.text}
              strokeWidth={1.5}
              strokeDasharray="6 4"
            />
          </Svg>
        </View>
      </View>
      <Text style={styles.goalLabel}>Meta</Text>
    </View>
  );
}

type DayBarProps = {
  letter: string;
  date: string;
  today: string;
  day?: RecordedDay;
  onPress: () => void;
};

function DayBar({ letter, date, today, day, onPress }: DayBarProps) {
  const future = date > today;
  const eaten = day !== undefined && day.kcal > 0;
  const onTarget = eaten && isKcalOnTarget(day.kcal, day.kcalGoal);
  const targetHeight = eaten ? barHeight(day) : future ? 0 : EMPTY_HEIGHT;
  const height = useSharedValue(0);

  useEffect(() => {
    height.value = withTiming(targetHeight, GROW);
  }, [height, targetHeight]);

  const barStyle = useAnimatedStyle(() => ({ height: height.value }));
  const { title, subtitle } = describeDay(date, today);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}. ${describeCalories(day, onTarget)}`}
      accessibilityState={{ disabled: future }}
      disabled={future}
      onPress={onPress}
      style={({ pressed }) => [styles.day, pressed && styles.pressed]}
    >
      <View style={styles.plot}>
        <Animated.View
          style={[
            styles.bar,
            { backgroundColor: eaten ? colors.food : colors.line },
            eaten && !onTarget && styles.offTarget,
            barStyle,
          ]}
        />
      </View>
      <Text style={[styles.letter, date === today && styles.today, future && styles.future]}>
        {letter}
      </Text>
    </Pressable>
  );
}

function barHeight({ kcal, kcalGoal }: RecordedDay): number {
  const share = Math.min(kcal / kcalGoal, TALLEST_SHARE);
  return Math.max(share * GOAL_HEIGHT, SMALLEST_HEIGHT);
}

function describeCalories(day: RecordedDay | undefined, onTarget: boolean): string {
  if (!day || day.kcal === 0) return "Sem comida anotada";
  const calories = `${formatInteger(day.kcal)} de ${formatInteger(day.kcalGoal)} calorias`;
  return `${calories}, ${onTarget ? "na meta" : "fora da meta"}`;
}

const styles = StyleSheet.create({
  chart: { flexDirection: "row" },
  bars: { flex: 1, flexDirection: "row" },
  goalLine: { position: "absolute", left: 0, right: 0, top: PLOT_HEIGHT - GOAL_HEIGHT - 1 },
  goalLabel: {
    marginTop: PLOT_HEIGHT - GOAL_HEIGHT - 10,
    marginLeft: 8,
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  day: { flex: 1, alignItems: "center", gap: 8 },
  pressed: { opacity: 0.6 },
  plot: {
    height: PLOT_HEIGHT,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  bar: { width: 28, borderRadius: 8 },
  offTarget: { opacity: 0.4 },
  letter: { fontFamily: fonts.bold, fontSize: 16, color: colors.textMuted },
  today: { color: colors.text },
  future: { opacity: 0.4 },
});
