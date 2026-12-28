import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { loop } from "./camp-moment";
import { share, VICTORY } from "./victory-moment";

const BURST_SECONDS = 1;
const BURST_FALL = 90;
const BURST_COUNT = 16;
const RISES_PER_LOOP = 19;
const FIRE_HEIGHT = 70;

const BURST = Array.from({ length: BURST_COUNT }, (_, index) => {
  const angle = -Math.PI * (0.04 + (0.92 * index) / (BURST_COUNT - 1));
  const reach = 95 + ((index * 61) % 90);
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, size: 5 + (index % 3) * 2 };
});

const RISING = [
  { from: -14, size: 6, start: 0, rise: 150, drift: -18 },
  { from: 10, size: 5, start: 0.18, rise: 180, drift: 14 },
  { from: -24, size: 4, start: 0.34, rise: 130, drift: -26 },
  { from: 4, size: 7, start: 0.5, rise: 165, drift: 10 },
  { from: 22, size: 4, start: 0.66, rise: 140, drift: 24 },
  { from: -6, size: 5, start: 0.82, rise: 190, drift: -8 },
] as const;

type CampSparksProps = {
  fire: { x: number; y: number };
  moment: SharedValue<number>;
  clock: SharedValue<number>;
};

export function CampSparks({ fire, moment, clock }: CampSparksProps) {
  const position = { left: fire.x, top: fire.y - FIRE_HEIGHT };
  return (
    <Animated.View style={[styles.origin, position]}>
      {BURST.map((spark) => (
        <BurstSpark key={spark.x} {...spark} moment={moment} />
      ))}
      {RISING.map((spark) => (
        <RisingSpark key={spark.start} {...spark} moment={moment} clock={clock} />
      ))}
    </Animated.View>
  );
}

type BurstSparkProps = (typeof BURST)[number] & { moment: SharedValue<number> };

function BurstSpark({ x, y, size, moment }: BurstSparkProps) {
  const style = useAnimatedStyle(() => {
    const age = share(moment.value, VICTORY.burst, VICTORY.burst + BURST_SECONDS);
    const flown = 1 - (1 - age) ** 2.4;
    return {
      opacity: age === 0 ? 0 : 1 - age ** 3,
      transform: [
        { translateX: x * flown },
        { translateY: y * flown + BURST_FALL * age * age },
        { scale: 1.3 - age },
      ],
    };
  });
  return <Animated.View style={[styles.spark, { width: size, height: size }, style]} />;
}

type RisingSparkProps = (typeof RISING)[number] & Omit<CampSparksProps, "fire">;

function RisingSpark({ from, size, start, rise, drift, moment, clock }: RisingSparkProps) {
  const style = useAnimatedStyle(() => {
    const age = loop(clock.value, RISES_PER_LOOP, start);
    return {
      opacity: Math.sin(Math.PI * age) * share(moment.value, VICTORY.burst, VICTORY.leap),
      transform: [
        { translateX: from + drift * Math.sin(age * 5) },
        { translateY: -rise * age },
        { scale: 1.1 - age * 0.6 },
      ],
    };
  });
  return <Animated.View style={[styles.spark, { width: size, height: size }, style]} />;
}

const styles = StyleSheet.create({
  origin: { position: "absolute" },
  spark: { position: "absolute", borderRadius: 8, backgroundColor: "#FFE3A0" },
});
