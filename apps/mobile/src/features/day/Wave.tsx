import { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

const WAVE_HEIGHT = 40;
const WAVE_AMPLITUDE = 14;

export function useWavePhase(duration: number) {
  const reducedMotion = useReducedMotion();
  const phase = useSharedValue(0);
  useEffect(() => {
    if (reducedMotion) return;
    phase.value = withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1);
  }, [phase, duration, reducedMotion]);
  return phase;
}

type WaveProps = {
  color: string;
  gradient?: string;
  surge?: SharedValue<number>;
  wavelength: number;
  duration: number;
  lift: number;
  reverse?: boolean;
};

export function Wave({
  color,
  gradient,
  surge,
  wavelength,
  duration,
  lift,
  reverse = false,
}: WaveProps) {
  const { width } = useWindowDimensions();
  const phase = useWavePhase(duration);
  const count = Math.ceil(width / wavelength) + 1;

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: -wavelength * (reverse ? 1 - phase.value : phase.value) },
      { scaleY: surge ? surge.value : 1 },
    ],
  }));

  return (
    <View style={[styles.fill, { top: -lift }]}>
      <Animated.View style={[styles.crest, style]}>
        <Svg width={wavelength * count} height={WAVE_HEIGHT}>
          <Path d={wavePath(wavelength, count)} fill={color} />
        </Svg>
      </Animated.View>
      <View
        style={[styles.body, { backgroundColor: color, experimental_backgroundImage: gradient }]}
      />
    </View>
  );
}

function wavePath(wavelength: number, count: number) {
  const middle = WAVE_HEIGHT / 2;
  const half = wavelength / 2;
  const curves = Array.from({ length: count * 2 }, (_, index) => {
    const peak = middle + (index % 2 === 0 ? -WAVE_AMPLITUDE : WAVE_AMPLITUDE);
    return `Q${index * half + half / 2} ${peak} ${(index + 1) * half} ${middle}`;
  });
  return `M0 ${middle}${curves.join("")}V${WAVE_HEIGHT}H0Z`;
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  crest: { position: "absolute", top: -WAVE_HEIGHT / 2, left: 0 },
  body: { position: "absolute", top: WAVE_HEIGHT / 2, bottom: 0, left: 0, right: 0 },
});
