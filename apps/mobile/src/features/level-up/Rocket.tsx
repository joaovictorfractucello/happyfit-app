import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import flameArt from "../../../assets/level/flame.webp";
import haloArt from "../../../assets/level/halo.webp";
import rocketArt from "../../../assets/level/rocket.webp";
import { fonts } from "../../ui/theme";
import { wave } from "../day/camp-moment";
import { easeOut, share } from "../day/victory-moment";
import type { LaunchLayout } from "./launch-layout";
import { inSpace, LAUNCH_START, shock, thrust } from "./launch-moment";
import { LevelSwap } from "./LevelSwap";

const ARRIVES_FROM = 0.4;
const HALO_OPACITY = 0.42;
const NUMBER_SHARE = 0.17;
const COMFORTABLE_DIGITS = 2;
const NUMBER_POP = 0.35;

type RocketProps = {
  layout: LaunchLayout;
  levels: { before: number; after: number };
  moment: SharedValue<number>;
  clock: SharedValue<number>;
  onImageLoad: () => void;
};

export function Rocket({ layout, levels, moment, clock, onImageLoad }: RocketProps) {
  const { rocket } = layout;
  const { width } = rocket;
  const digits = String(levels.after).length;
  const numberSize = width * NUMBER_SHARE * Math.min(COMFORTABLE_DIGITS / digits, 1);

  const flightStyle = useAnimatedStyle(() => {
    const arrived = easeOut(share(moment.value, LAUNCH_START, LAUNCH_START + 0.62));
    const jolt = shock(moment.value, 5);
    const shake = jolt > 0 ? 7 * jolt : 1 + 3 * thrust(moment.value);
    const floating = inSpace(moment.value);
    return {
      transform: [
        { translateX: shake * Math.sin(moment.value * 83) },
        {
          translateY:
            (1 - arrived) * ARRIVES_FROM * width +
            shake * Math.cos(moment.value * 71) +
            floating * 7 * wave(clock.value, 24),
        },
        { rotate: `${floating * 1.4 * wave(clock.value, 17)}deg` },
      ],
    };
  });
  const flameStyle = useAnimatedStyle(() => {
    const flicker = 0.1 * wave(clock.value, 450) + 0.06 * wave(clock.value, 296);
    const flare = 0.35 * shock(moment.value, 4) + 0.12 * thrust(moment.value);
    return {
      transform: [
        { scaleX: 1 + 0.04 * wave(clock.value, 370) },
        { scaleY: 0.94 + flicker + flare },
      ],
    };
  });
  const haloStyle = useAnimatedStyle(() => ({ opacity: HALO_OPACITY * inSpace(moment.value) }));

  return (
    <Animated.View style={[styles.rocket, rocket, flightStyle]}>
      <Animated.View style={[styles.halo, haloStyle]}>
        <Image source={haloArt} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[styles.flame, flameStyle]}>
        <Image source={flameArt} style={StyleSheet.absoluteFill} onLoadEnd={onImageLoad} />
      </Animated.View>
      <Image source={rocketArt} style={styles.body} onLoadEnd={onImageLoad} />
      <View style={styles.window}>
        <LevelSwap
          before={String(levels.before)}
          after={String(levels.after)}
          pop={NUMBER_POP}
          textStyle={[styles.number, { fontSize: numberSize, lineHeight: numberSize * 1.25 }]}
          moment={moment}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  rocket: { position: "absolute" },
  halo: { position: "absolute", left: "-12%", top: "-6.7%", width: "124%", height: "89.5%" },
  flame: {
    position: "absolute",
    left: "29.37%",
    top: "73.51%",
    width: "41.26%",
    height: "26.49%",
    transformOrigin: "50% 8%",
  },
  body: { position: "absolute", top: 0, left: 0, width: "100%", height: "76.18%" },
  window: {
    position: "absolute",
    left: "25%",
    top: "41.9%",
    width: "50%",
    height: "20%",
    justifyContent: "center",
  },
  number: { fontFamily: fonts.extraBold, letterSpacing: -1, textAlign: "center", color: "#FFFFFF" },
});
