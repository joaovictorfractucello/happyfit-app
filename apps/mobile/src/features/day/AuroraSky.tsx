import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import aurora from "../../../assets/water/aurora.jpg";
import { colors } from "../../ui/theme";

const DRIFT_MS = 9000;
const TWINKLE_MS = 1900;

type Star = { left: `${number}%`; top: `${number}%`; size: number };

const STARS: Star[] = Array.from({ length: 22 }, () => ({
  left: `${Math.random() * 100}%`,
  top: `${16 + Math.random() * 46}%`,
  size: 1.6 + Math.random() * 2.4,
}));

export function AuroraSky({ height }: { height: number }) {
  const drift = useSway(DRIFT_MS);
  const twinkle = useSway(TWINKLE_MS);
  const driftStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1.03 + drift.value * 0.05 }],
  }));

  return (
    <View style={[styles.sky, { height }]}>
      <Animated.View style={[StyleSheet.absoluteFill, driftStyle]}>
        <Image source={aurora} style={StyleSheet.absoluteFill} contentFit="cover" />
      </Animated.View>
      <Stars stars={STARS.slice(0, 11)} twinkle={twinkle} />
      <Stars stars={STARS.slice(11)} twinkle={twinkle} opposite />
      <View style={[StyleSheet.absoluteFill, styles.fade]} />
    </View>
  );
}

type StarsProps = { stars: Star[]; twinkle: SharedValue<number>; opposite?: boolean };

export function Stars({ stars, twinkle, opposite = false }: StarsProps) {
  const style = useAnimatedStyle(() => ({
    opacity: 0.3 + 0.6 * (opposite ? 1 - twinkle.value : twinkle.value),
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      {stars.map(({ left, top, size }, index) => (
        <View key={index} style={[styles.star, { left, top, width: size, height: size }]} />
      ))}
    </Animated.View>
  );
}

export function useSway(duration: number) {
  const reducedMotion = useReducedMotion();
  const sway = useSharedValue(0);
  useEffect(() => {
    if (reducedMotion) return;
    sway.value = withRepeat(
      withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [sway, duration, reducedMotion]);
  return sway;
}

const styles = StyleSheet.create({
  sky: { position: "absolute", top: 0, left: 0, right: 0, overflow: "hidden" },
  star: { position: "absolute", borderRadius: 9, backgroundColor: "#FFFFFF" },
  fade: {
    experimental_backgroundImage: `linear-gradient(to bottom, ${colors.background}00 70%, ${colors.background} 100%)`,
  },
});
