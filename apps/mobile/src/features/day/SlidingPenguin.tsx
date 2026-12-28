import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import penguinArt from "../../../assets/food/penguin.webp";
import { loop, wave } from "./camp-moment";
import { clamp, easeOut, share } from "./victory-moment";

const ENTER = 0.72;
const STOP = 1.55;
const CALM = STOP + 0.9;
const LEAN_BACK = -0.17;
const BREATHS_PER_LOOP = 17;
const ROCKS_PER_LOOP = 11;
const STEAM_PER_LOOP = 23;
const SPRAY_SECONDS = 0.6;
const SPRAY_FALL = 230;

const SPRAY = Array.from({ length: 14 }, (_, index) => ({
  leaveAt: ENTER + 0.12 + index * 0.05,
  speedX: 40 + ((index * 47) % 90),
  speedY: -(60 + ((index * 71) % 90)),
  size: 6 + ((index * 3) % 4) * 3,
}));

const STEAM = [
  { left: "71%", start: 0 },
  { left: "77%", start: 0.36 },
  { left: "83%", start: 0.7 },
] as const;

function slideOffset(moment: number, distance: number) {
  "worklet";
  return -(1 - easeOut(share(moment, ENTER, STOP))) * distance;
}

type SlidingPenguinProps = {
  width: number;
  moment: SharedValue<number>;
  clock: SharedValue<number>;
  onImageLoad: () => void;
};

export function SlidingPenguin({ width, moment, clock, onImageLoad }: SlidingPenguinProps) {
  const distance = width * 1.15;

  const slideStyle = useAnimatedStyle(() => ({
    opacity: moment.value > ENTER ? 1 : 0,
    transform: [{ translateX: slideOffset(moment.value, distance) }],
  }));
  const bodyStyle = useAnimatedStyle(() => {
    const slide = share(moment.value, ENTER, STOP);
    const lean = LEAN_BACK * (1 - slide ** 3);
    const stopped = Math.max(moment.value - STOP + 0.12, 0);
    const recoil = 0.13 * Math.exp(-4.2 * stopped) * Math.sin(stopped * 10);
    const bump = Math.abs(Math.sin(moment.value * 26)) * 4 * (1 - slide);
    const calm = share(moment.value, STOP, CALM);
    const squash = 0.05 * Math.exp(-5 * stopped) * Math.sin(stopped * 13);
    return {
      transform: [
        { translateY: -bump },
        { rotate: `${lean + recoil + 0.012 * calm * wave(clock.value, ROCKS_PER_LOOP)}rad` },
        { scaleY: 1 - squash + 0.012 * calm * wave(clock.value, BREATHS_PER_LOOP) },
      ],
    };
  });

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, slideStyle]}>
        <View style={styles.shadow} />
        <Animated.View style={[styles.penguin, bodyStyle]}>
          <Image
            source={penguinArt}
            onLoadEnd={onImageLoad}
            style={StyleSheet.absoluteFill}
            accessibilityLabel="Pinguim assando um peixe na fogueira"
          />
          {STEAM.map((wisp) => (
            <Steam key={wisp.start} {...wisp} moment={moment} clock={clock} />
          ))}
        </Animated.View>
      </Animated.View>
      {SPRAY.map((flake) => (
        <Spray key={flake.leaveAt} {...flake} distance={distance} moment={moment} />
      ))}
    </View>
  );
}

type SteamProps = (typeof STEAM)[number] & Omit<SlidingPenguinProps, "width" | "onImageLoad">;

function Steam({ left, start, moment, clock }: SteamProps) {
  const style = useAnimatedStyle(() => {
    const age = loop(clock.value, STEAM_PER_LOOP, start);
    return {
      opacity: Math.sin(Math.PI * age) * 0.75 * share(moment.value, STOP, CALM),
      transform: [{ translateY: -26 * age }, { scaleY: 0.7 + age * 0.4 }],
    };
  });
  return (
    <Animated.View style={[styles.steam, { left }, style]}>
      <Svg width={12} height={26} viewBox="0 0 12 26">
        <Path
          d="M6 25C1 20 11 16 6 11C2 7 9 5 6 1"
          stroke="#FFFFFF"
          strokeWidth={2.6}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
}

type SprayProps = (typeof SPRAY)[number] & { distance: number; moment: SharedValue<number> };

function Spray({ leaveAt, speedX, speedY, size, distance, moment }: SprayProps) {
  const style = useAnimatedStyle(() => {
    const age = moment.value - leaveAt;
    const flown = clamp(age / SPRAY_SECONDS);
    return {
      opacity: age <= 0 ? 0 : 1 - flown ** 2,
      transform: [
        { translateX: slideOffset(leaveAt, distance) + speedX * age },
        { translateY: Math.min(speedY * age + SPRAY_FALL * age * age, 6) },
        { scale: 1.2 - flown * 0.6 },
      ],
    };
  });
  return <Animated.View style={[styles.spray, { width: size, height: size }, style]} />;
}

const styles = StyleSheet.create({
  shadow: {
    position: "absolute",
    left: "-6%",
    width: "70%",
    bottom: "-6%",
    height: "19%",
    experimental_backgroundImage: "radial-gradient(ellipse, #2A184099 0%, #2A184000 68%)",
  },
  penguin: {
    position: "absolute",
    left: "0.26%",
    top: "0.58%",
    width: "96.77%",
    height: "97.67%",
    transformOrigin: "35% 100%",
  },
  steam: { position: "absolute", top: "2%" },
  spray: {
    position: "absolute",
    left: "52%",
    bottom: "3%",
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
  },
});
