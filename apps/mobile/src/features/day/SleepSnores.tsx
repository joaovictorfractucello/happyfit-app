import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { colors, fonts } from "../../ui/theme";
import { share, VICTORY } from "./victory-moment";

const AFTER_LANDING_MS = 700;
const CYCLE_MS = 6000;
const LIFE = 0.38;
const STAGGER = 0.11;
const RISE = 22;
const DRIFT = 10;

const SNORES = [
  { letter: "z", left: "60%", top: "21%", size: 24 },
  { letter: "Z", left: "70%", top: "10%", size: 32 },
  { letter: "Z", left: "82%", top: "-2%", size: 42 },
] as const;

export function SleepSnores() {
  const cycle = useSharedValue(0);

  useEffect(() => {
    const snoring = withTiming(1, { duration: CYCLE_MS, easing: Easing.linear });
    cycle.value = withDelay(VICTORY.land * 1000 + AFTER_LANDING_MS, withRepeat(snoring, -1));
  }, [cycle]);

  return SNORES.map((snore, index) => (
    <Snore key={index} {...snore} start={index * STAGGER} cycle={cycle} />
  ));
}

type SnoreProps = (typeof SNORES)[number] & { start: number; cycle: SharedValue<number> };

function Snore({ letter, left, top, size, start, cycle }: SnoreProps) {
  const style = useAnimatedStyle(() => {
    const age = share(cycle.value, start, start + LIFE);
    return {
      opacity: Math.sin(Math.PI * age),
      transform: [
        { translateX: (age - 0.5) * DRIFT },
        { translateY: (0.5 - age) * RISE },
        { scale: 0.7 + age * 0.3 },
      ],
    };
  });

  return (
    <Animated.Text
      allowFontScaling={false}
      importantForAccessibility="no"
      style={[styles.snore, { left, top, fontSize: size }, style]}
    >
      {letter}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  snore: {
    position: "absolute",
    fontFamily: fonts.extraBold,
    color: colors.text,
    textShadowColor: "#140D33",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
});
