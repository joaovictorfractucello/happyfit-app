import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import skyArt from "../../../assets/level/sky.jpg";
import { loop, wave } from "../day/camp-moment";
import { share, VICTORY } from "../day/victory-moment";
import { Light } from "../hatch/light";
import type { LaunchLayout } from "./launch-layout";
import { climb, inSpace, thrust, travelled } from "./launch-moment";

export const SPACE = "#0A152C";
const DEEP_SPACE = "#070B1C";
const DEEPEN = 0.35;
const TRAVEL_PER_STAR_LOOP = 2600;

const STARS = Array.from({ length: 34 }, (_, index) => ({
  x: ((index * index * 13 + index * 7) % 97) / 97,
  y: ((index * index * 29 + index * 53 + 11) % 89) / 89,
  size: 1.8 + ((index * 7) % 5) * 0.75,
  opacity: 0.45 + ((index * 3) % 4) * 0.18,
}));

const SPARKLES = [
  { x: 0.1, y: 0.25, size: 30, turns: 21 },
  { x: 0.9, y: 0.22, size: 36, turns: 26 },
  { x: 0.07, y: 0.56, size: 26, turns: 30 },
  { x: 0.94, y: 0.51, size: 24, turns: 23 },
  { x: 0.87, y: 0.7, size: 20, turns: 28 },
] as const;

const SPEED_LINES = Array.from({ length: 10 }, (_, index) => ({
  x: ((index * 41 + 6) % 100) / 100,
  y: ((index * 29) % 100) / 100,
  length: 60 + (index % 4) * 18,
}));

type SkyProps = { layout: LaunchLayout; moment: SharedValue<number> };
type LivingSkyProps = SkyProps & { clock: SharedValue<number> };

export function LaunchSky({ layout, moment, onImageLoad }: SkyProps & { onImageLoad: () => void }) {
  const { firstTop, lastTop, left, width, height } = layout.sky;
  const skyStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: firstTop + (lastTop - firstTop) * climb(moment.value) }],
  }));
  const deepStyle = useAnimatedStyle(() => ({ opacity: DEEPEN * inSpace(moment.value) }));

  return (
    <>
      <Animated.View style={[styles.sky, { left, width, height }, skyStyle]}>
        <Image source={skyArt} style={StyleSheet.absoluteFill} onLoadEnd={onImageLoad} />
        <View style={styles.seam} />
      </Animated.View>
      <Animated.View style={[styles.deepSpace, deepStyle]} />
    </>
  );
}

export function Stars({ layout, moment, clock }: LivingSkyProps) {
  const { width, height } = layout.screen;
  const style = useAnimatedStyle(() => {
    const flown = travelled(moment.value) / TRAVEL_PER_STAR_LOOP + clock.value * 2;
    return {
      opacity: inSpace(moment.value),
      transform: [{ translateY: ((flown % 1) - 1) * height }],
    };
  });
  return (
    <Animated.View style={[styles.stars, { height: height * 2 }, style]}>
      {[0, height].flatMap((offset) =>
        STARS.map(({ x, y, size, opacity }, index) => (
          <View
            key={`${offset}-${index}`}
            style={[
              styles.star,
              { left: x * width, top: offset + y * height, width: size, height: size, opacity },
            ]}
          />
        )),
      )}
    </Animated.View>
  );
}

export function Sparkles({ layout, moment, clock }: LivingSkyProps) {
  const { width, height } = layout.screen;
  return SPARKLES.map(({ x, y, size, turns }) => (
    <Sparkle
      key={x}
      at={{ x: x * width, y: y * height }}
      size={size}
      turns={turns}
      moment={moment}
      clock={clock}
    />
  ));
}

type SparkleProps = Pick<LivingSkyProps, "moment" | "clock"> & {
  at: { x: number; y: number };
  size: number;
  turns: number;
};

function Sparkle({ at, size, turns, moment, clock }: SparkleProps) {
  const style = useAnimatedStyle(() => {
    const twinkle = 0.7 + 0.3 * wave(clock.value, turns);
    return { opacity: inSpace(moment.value) * twinkle, transform: [{ scale: twinkle }] };
  });
  return <Light shape="spark" color="#DDF1FF" at={at} width={size} style={style} />;
}

export function ShootingStar({ layout, moment, clock }: LivingSkyProps) {
  const { width, height } = layout.screen;
  const style = useAnimatedStyle(() => {
    const flight = loop(clock.value, 9, 0.62) / 0.09;
    const visible = flight < 1 && moment.value > VICTORY.title;
    return {
      opacity: visible ? Math.sin(Math.PI * flight) : 0,
      transform: [
        { translateX: width * (1 - 0.5 * flight) },
        { translateY: height * (0.52 + 0.1 * flight) },
        { rotate: "-23deg" },
      ],
    };
  });
  return <Animated.View style={[styles.shootingStar, style]} />;
}

export function SpeedLines({ layout, moment }: SkyProps) {
  const { width, height } = layout.screen;
  const style = useAnimatedStyle(() => ({
    opacity:
      (0.25 + 0.3 * thrust(moment.value)) *
      (1 - share(moment.value, VICTORY.burst + 0.1, VICTORY.title)),
    transform: [{ translateY: travelled(moment.value) * 1.7 - height }],
  }));
  return (
    <Animated.View style={[styles.speedLines, { height: height * 2 }, style]}>
      {SPEED_LINES.map(({ x, y, length }) => (
        <View
          key={x}
          style={[styles.speedLine, { left: x * width, top: y * height * 2, height: length }]}
        />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sky: { position: "absolute", top: 0 },
  seam: {
    position: "absolute",
    top: -1,
    left: 0,
    right: 0,
    height: 70,
    experimental_backgroundImage: `linear-gradient(to bottom, ${SPACE}, ${SPACE}00)`,
  },
  deepSpace: { ...StyleSheet.absoluteFill, backgroundColor: DEEP_SPACE },
  stars: { position: "absolute", top: 0, left: 0, right: 0 },
  star: { position: "absolute", borderRadius: 9, backgroundColor: "#FFFFFF" },
  shootingStar: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 90,
    height: 3,
    borderRadius: 2,
    experimental_backgroundImage: "linear-gradient(to right, #FFFFFF, #FFFFFF00)",
  },
  speedLines: { position: "absolute", top: 0, left: 0, right: 0 },
  speedLine: { position: "absolute", width: 3, borderRadius: 2, backgroundColor: "#FFFFFF" },
});
