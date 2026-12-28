import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { loop, wave } from "./camp-moment";
import { share, VICTORY } from "./victory-moment";

const DAY_OPACITY = 0.55;

// Whole falls per loop, so no flake jumps when the clock restarts.
const FLAKES = Array.from({ length: 20 }, (_, index) => ({
  x: ((index * 61) % 100) / 100,
  size: 3 + (index % 4) * 1.3,
  start: ((index * 37) % 100) / 100,
  falls: 7 + (index % 4) * 2,
  sway: 8 + (index % 3) * 6,
}));

type SnowfallProps = {
  width: number;
  height: number;
  moment: SharedValue<number>;
  clock: SharedValue<number>;
};

export function Snowfall({ width, height, moment, clock }: SnowfallProps) {
  const style = useAnimatedStyle(() => ({
    opacity: 0.9 - (0.9 - DAY_OPACITY) * share(moment.value, VICTORY.burst, VICTORY.land),
  }));
  return (
    <Animated.View style={[styles.sky, { height }, style]}>
      {FLAKES.map((flake) => (
        <Flake key={flake.start} {...flake} x={flake.x * width} range={height} clock={clock} />
      ))}
    </Animated.View>
  );
}

type FlakeProps = (typeof FLAKES)[number] & { range: number; clock: SharedValue<number> };

function Flake({ x, size, start, falls, sway, range, clock }: FlakeProps) {
  const style = useAnimatedStyle(() => {
    const fallen = loop(clock.value, falls, start);
    return {
      opacity: Math.min(fallen * 8, (1 - fallen) * 5, 1),
      transform: [
        { translateX: x + sway * wave(clock.value, falls * 2, start) },
        { translateY: fallen * range },
      ],
    };
  });
  return <Animated.View style={[styles.flake, { width: size, height: size }, style]} />;
}

const styles = StyleSheet.create({
  sky: { position: "absolute", top: 0, left: 0, right: 0, overflow: "hidden" },
  flake: { position: "absolute", borderRadius: 9, backgroundColor: "#FFFFFF" },
});
