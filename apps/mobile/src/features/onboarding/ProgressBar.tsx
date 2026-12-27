import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { colors, radius } from "../../ui/theme";

const STARTING_FILL = 0.06;
const SLIDE_MS = 420;

export function ProgressBar({ current, total }: { current: number; total: number }) {
  const reducedMotion = useReducedMotion();
  const target = Math.max(STARTING_FILL, current / total);
  const fill = useSharedValue(target);

  useEffect(() => {
    fill.value = reducedMotion
      ? target
      : withTiming(target, { duration: SLIDE_MS, easing: Easing.out(Easing.cubic) });
  }, [fill, reducedMotion, target]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: current }}
      style={styles.track}
    >
      <Animated.View style={[styles.fill, fillStyle]}>
        <View style={styles.shine} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.raise,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: radius.pill,
    backgroundColor: colors.brand,
    paddingHorizontal: 8,
    paddingTop: 4,
  },
  shine: { height: 4, borderRadius: radius.pill, backgroundColor: "rgba(255,255,255,0.4)" },
});
