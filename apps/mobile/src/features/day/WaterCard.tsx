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
import { colors, fonts } from "../../ui/theme";
import type { Day, DayChanges } from "./day-api";
import { formatInteger } from "./format";
import { useAddWater } from "./useAddWater";
import { Glyph, type GlyphName } from "../home/HomeIcons";

const GLASS_ML = 250;
const MAX_DROPS = 16;
const LARGE_DROPS = 12;

type WaterCardProps = {
  day: Day;
  onChange: (changes: DayChanges) => void;
  saveFailed: boolean;
};

export function WaterCard({ day, onChange, saveFailed }: WaterCardProps) {
  const waterGoal = day.goals.waterMl;
  const addWater = useAddWater(day, onChange);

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
        <Text style={styles.title}>Água</Text>
        <Text style={styles.amount}>
          <Text style={styles.amountValue}>{formatInteger(day.waterMl)}</Text> de{" "}
          {formatInteger(waterGoal)} ml
        </Text>
      </View>

      <View style={styles.water}>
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
  const size = total > LARGE_DROPS ? 16 : 20;
  return (
    <View style={styles.glasses} accessibilityElementsHidden importantForAccessibility="no">
      {Array.from({ length: total }, (_, index) => (
        <Drop key={index} full={index < full} size={size} />
      ))}
    </View>
  );
}

function Drop({ full, size }: { full: boolean; size: number }) {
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
      <Glyph name="drop" color={full ? colors.water : colors.line} size={size} />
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
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 18, color: colors.text, letterSpacing: -0.3 },
  water: { gap: 12 },
  amount: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  amountValue: { fontFamily: fonts.extraBold, color: colors.text },
  glasses: { flexDirection: "row", justifyContent: "space-between" },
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
  disabled: { opacity: 0.35 },
  pressed: { transform: [{ scale: 0.97 }] },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
});
