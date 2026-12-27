import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { clamp } from "./victory-moment";
import { useWavePhase } from "./Wave";

const LOOP_MS = 60_000;
const SWAYS_PER_LOOP = 9;
const SWAY = 5;
const OPACITY = 0.34;

type Bubble = { x: number; size: number; offset: number; risesPerLoop: number };

// Whole rises per loop, so nothing jumps when the clock restarts.
export function createBubbles(count: number, slowest: number, fastest: number): Bubble[] {
  return Array.from({ length: count }, () => ({
    x: Math.random(),
    size: 5 + Math.random() * 10,
    offset: Math.random(),
    risesPerLoop: Math.round(slowest + Math.random() * (fastest - slowest)),
  }));
}

type BubblesProps = {
  bubbles: Bubble[];
  width: number;
  range: number;
  hidden: SharedValue<boolean>;
  visibility: (x: number, rise: number) => number;
};

export function Bubbles({ bubbles, ...field }: BubblesProps) {
  const clock = useWavePhase(LOOP_MS);
  return (
    <View style={StyleSheet.absoluteFill}>
      {bubbles.map((bubble, index) => (
        <RisingBubble key={index} bubble={bubble} clock={clock} {...field} />
      ))}
    </View>
  );
}

type RisingBubbleProps = Omit<BubblesProps, "bubbles"> & {
  bubble: Bubble;
  clock: SharedValue<number>;
};

function RisingBubble({ bubble, clock, width, range, hidden, visibility }: RisingBubbleProps) {
  const { size, offset, risesPerLoop } = bubble;
  const left = bubble.x * width;

  const style = useAnimatedStyle(() => {
    if (hidden.value) return { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }] };
    const rise = ((offset + clock.value * risesPerLoop) % 1) * range;
    const sway = Math.sin((clock.value * SWAYS_PER_LOOP + offset) * Math.PI * 2) * SWAY;
    return {
      opacity: OPACITY * clamp(rise / 40) * visibility(left + sway, rise),
      transform: [{ translateX: left + sway }, { translateY: -rise }],
    };
  });

  return <Animated.View style={[styles.bubble, { width: size, height: size }, style]} />;
}

const styles = StyleSheet.create({
  bubble: {
    position: "absolute",
    left: 0,
    bottom: 0,
    borderRadius: 99,
    backgroundColor: "#BDE8FA",
  },
});
