import { MIN_SLEEP_HOURS } from "@happyfit/shared";
import * as Haptics from "expo-haptics";
import { useEffect, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Meter } from "../../ui/Meter";
import { colors, fonts, radius } from "../../ui/theme";
import type { Day, DayChanges } from "../day/day-api";
import { formatHours, formatInteger } from "../day/format";
import { Glyph, type GlyphName } from "./HomeIcons";

const GLASS_ML = 250;
const MAX_DROPS = 16;
const MAX_WATER_ML = 10_000;
const SLEEP_STEP_HOURS = 0.5;
const MAX_SLEEP_HOURS = 24;

type WaterRoutineCardProps = {
  day: Day;
  onChange: (changes: DayChanges) => void;
  saveFailed: boolean;
};

export function WaterRoutineCard({ day, onChange, saveFailed }: WaterRoutineCardProps) {
  const waterGoal = day.goals.waterMl;

  function addWater(milliliters: number) {
    const waterMl = Math.min(Math.max(day.waterMl + milliliters, 0), MAX_WATER_ML);
    const reachesGoal = day.waterMl < waterGoal && waterMl >= waterGoal;
    void (reachesGoal
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : Haptics.selectionAsync());
    onChange({ waterMl });
  }

  function changeSleep(direction: 1 | -1) {
    const current = day.sleepHours;
    const sleepHours =
      current === null
        ? MIN_SLEEP_HOURS
        : Math.min(Math.max(current + direction * SLEEP_STEP_HOURS, 0), MAX_SLEEP_HOURS);
    void Haptics.selectionAsync();
    onChange({ sleepHours });
  }

  function toggleCreatine() {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange({ creatine: !day.creatine });
  }

  return (
    <View style={styles.card}>
      <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 1 1">
        <Defs>
          <LinearGradient id="cardSheen" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.04} />
            <Stop offset="0.3" stopColor="#FFFFFF" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width={1} height={1} fill="url(#cardSheen)" />
      </Svg>

      <View style={styles.titleRow}>
        <Glyph name="drop" color={colors.water} size={24} />
        <Text style={styles.title}>Água e rotina</Text>
      </View>

      <View style={styles.water}>
        <View style={styles.spread}>
          <Text style={styles.label}>Água</Text>
          <Text style={styles.amount}>
            <Text style={styles.amountValue}>{formatInteger(day.waterMl)}</Text> de{" "}
            {formatInteger(waterGoal)} ml
          </Text>
        </View>
        <Meter progress={day.waterMl / waterGoal} color={colors.water} height={10} />
        <Glasses waterMl={day.waterMl} goal={waterGoal} />
        <View style={styles.trio}>
          <ActionButton
            glyph="plus"
            label="250 ml"
            accessibilityLabel="Somar 250 mililitros"
            onPress={() => addWater(250)}
          />
          <ActionButton
            glyph="plus"
            label="500 ml"
            accessibilityLabel="Somar 500 mililitros"
            onPress={() => addWater(500)}
          />
          <ActionButton
            glyph="minus"
            label="250 ml"
            accessibilityLabel="Tirar 250 mililitros"
            onPress={() => addWater(-250)}
            disabled={day.waterMl === 0}
          />
        </View>
      </View>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: day.creatine }}
        onPress={toggleCreatine}
        style={({ pressed }) => [styles.line, pressed && styles.pressed]}
      >
        <View style={[styles.checkbox, day.creatine && styles.checkboxOn]}>
          {day.creatine ? <Glyph name="check" color={colors.onBrand} size={16} /> : null}
        </View>
        <Text style={styles.lineText}>Tomei a creatina (3 a 5 g)</Text>
      </Pressable>

      <View style={styles.line}>
        <Glyph name="moon" color={colors.sleep} size={22} />
        <Text style={styles.lineText}>Horas de sono</Text>
        <RoundButton
          glyph="minus"
          accessibilityLabel="Menos meia hora de sono"
          onPress={() => changeSleep(-1)}
          disabled={!day.sleepHours}
        />
        <Text
          style={[styles.sleepValue, day.sleepHours === null && styles.sleepEmpty]}
          accessibilityLabel={
            day.sleepHours === null ? "Sono não anotado" : `${formatHours(day.sleepHours)} de sono`
          }
        >
          {day.sleepHours === null ? "—" : formatHours(day.sleepHours)}
        </Text>
        <RoundButton
          glyph="plus"
          accessibilityLabel="Mais meia hora de sono"
          onPress={() => changeSleep(1)}
          disabled={day.sleepHours === MAX_SLEEP_HOURS}
        />
      </View>

      {saveFailed ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          Não consegui salvar. Verifique a internet e tente de novo.
        </Text>
      ) : null}
    </View>
  );
}

function Glasses({ waterMl, goal }: { waterMl: number; goal: number }) {
  const total = Math.min(MAX_DROPS, Math.ceil(goal / GLASS_ML));
  const full = Math.floor(waterMl / GLASS_ML);
  return (
    <View style={styles.glasses} accessibilityElementsHidden importantForAccessibility="no">
      {Array.from({ length: total }, (_, index) => (
        <Drop key={index} full={index < full} />
      ))}
    </View>
  );
}

function Drop({ full }: { full: boolean }) {
  const scale = useSharedValue(1);
  const wasFull = useRef(full);

  useEffect(() => {
    const filledNow = full && !wasFull.current;
    wasFull.current = full;
    if (!filledNow) return;
    scale.value = withSequence(
      withTiming(0.5, { duration: 0 }),
      withSpring(1, { damping: 8, stiffness: 260 }),
    );
  }, [full, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={style}>
      <Glyph name="drop" color={full ? colors.water : colors.line} size={20} />
    </Animated.View>
  );
}

type ActionButtonProps = {
  glyph: GlyphName;
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
};

function ActionButton({ glyph, label, accessibilityLabel, onPress, disabled }: ActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Glyph name={glyph} color={colors.water} size={14} />
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

type RoundButtonProps = {
  glyph: "plus" | "minus";
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
};

function RoundButton({ glyph, accessibilityLabel, onPress, disabled }: RoundButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.round,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Glyph name={glyph} color={colors.sleep} size={14} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
    padding: 20,
    gap: 16,
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { fontFamily: fonts.bold, fontSize: 18, color: colors.text, letterSpacing: -0.3 },
  water: { gap: 12 },
  spread: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  label: { fontFamily: fonts.semiBold, fontSize: 15, color: colors.text },
  amount: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  amountValue: { fontFamily: fonts.extraBold, color: colors.text },
  glasses: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  trio: { flexDirection: "row", gap: 8 },
  action: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 14,
    backgroundColor: colors.raise,
  },
  actionLabel: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  line: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 52,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  lineText: { flex: 1, fontFamily: fonts.semiBold, fontSize: 15, color: colors.text },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  round: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.raise,
  },
  sleepValue: {
    minWidth: 52,
    textAlign: "center",
    fontFamily: fonts.extraBold,
    fontSize: 18,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  sleepEmpty: { color: colors.textMuted },
  disabled: { opacity: 0.35 },
  pressed: { transform: [{ scale: 0.97 }] },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
});
