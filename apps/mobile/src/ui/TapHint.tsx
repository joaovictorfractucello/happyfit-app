import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { colors, fonts } from "./theme";

export function TapHint({ label }: { label: string }) {
  const reducedMotion = useReducedMotion();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) return;
    pulse.value = withRepeat(
      withSequence(withTiming(0.45, { duration: 700 }), withTiming(1, { duration: 700 })),
      -1,
    );
  }, [pulse, reducedMotion]);

  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));
  return <Animated.Text style={[styles.hint, style]}>{label}</Animated.Text>;
}

const styles = StyleSheet.create({
  hint: { fontFamily: fonts.semiBold, fontSize: 18, textAlign: "center", color: colors.brand },
});
