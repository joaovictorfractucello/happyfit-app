import * as Haptics from "expo-haptics";
import { useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from "react-native";
import { colors, fonts, spacing } from "./theme";

type RulerProps = {
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
};

const TICK_WIDTH = 12;
const LABEL_EVERY = 10;
const MID_TICK_EVERY = 5;

export function Ruler({ value, min, max, unit, onChange }: RulerProps) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  const ticks = Array.from({ length: max - min + 1 }, (_, index) => min + index);

  function handleLayout(event: LayoutChangeEvent) {
    const measured = event.nativeEvent.layout.width;
    setWidth(measured);
    scrollRef.current?.scrollTo({ x: (value - min) * TICK_WIDTH, animated: false });
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = min + Math.round(event.nativeEvent.contentOffset.x / TICK_WIDTH);
    const clamped = Math.min(max, Math.max(min, next));
    if (clamped === value) return;
    void Haptics.selectionAsync();
    onChange(clamped);
  }

  function nudge(step: number) {
    const next = Math.min(max, Math.max(min, value + step));
    scrollRef.current?.scrollTo({ x: (next - min) * TICK_WIDTH, animated: true });
    onChange(next);
  }

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={unit === "cm" ? "Altura" : "Peso"}
      accessibilityValue={{ min, max, now: value, text: `${value} ${unit}` }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) =>
        nudge(event.nativeEvent.actionName === "increment" ? 1 : -1)
      }
      style={styles.wrapper}
    >
      <Text style={styles.value}>
        {value}
        <Text style={styles.unit}> {unit}</Text>
      </Text>
      <View style={styles.rulerArea} onLayout={handleLayout}>
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={TICK_WIDTH}
          decelerationRate="fast"
          scrollEventThrottle={16}
          onScroll={handleScroll}
          contentContainerStyle={{ paddingHorizontal: Math.max(0, width / 2 - TICK_WIDTH / 2) }}
        >
          {ticks.map((tick) => (
            <Tick key={tick} tick={tick} />
          ))}
        </ScrollView>
        <View pointerEvents="none" style={styles.indicator} />
      </View>
    </View>
  );
}

function Tick({ tick }: { tick: number }) {
  const labeled = tick % LABEL_EVERY === 0;
  const medium = tick % MID_TICK_EVERY === 0;
  return (
    <View style={styles.tickSlot}>
      <View style={[styles.tick, medium && styles.tickMedium, labeled && styles.tickLabeled]} />
      {labeled ? <Text style={styles.tickLabel}>{tick}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: "center", gap: spacing.lg, paddingVertical: spacing.lg },
  value: {
    fontFamily: fonts.extraBold,
    fontSize: 56,
    fontVariant: ["tabular-nums"],
    color: colors.brand,
  },
  unit: { fontFamily: fonts.bold, fontSize: 22, color: colors.textMuted },
  rulerArea: { alignSelf: "stretch", height: 96, justifyContent: "flex-start" },
  tickSlot: { width: TICK_WIDTH, alignItems: "center", gap: 4 },
  tick: { width: 2, height: 22, borderRadius: 1, backgroundColor: colors.line },
  tickMedium: { height: 32, backgroundColor: colors.textMuted },
  tickLabeled: { height: 44, backgroundColor: colors.text },
  tickLabel: {
    width: 40,
    textAlign: "center",
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
  indicator: {
    position: "absolute",
    top: 0,
    alignSelf: "center",
    width: 4,
    height: 56,
    borderRadius: 2,
    backgroundColor: colors.brand,
  },
});
