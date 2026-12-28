import { Image } from "expo-image";
import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import bigCloud from "../../../assets/level/cloud-1.webp";
import wideCloud from "../../../assets/level/cloud-2.webp";
import smallCloud from "../../../assets/level/cloud-3.webp";
import roundCloud from "../../../assets/level/cloud-4.webp";
import { share, VICTORY } from "../day/victory-moment";
import type { LaunchLayout } from "./launch-layout";
import { travelled } from "./launch-moment";

const CLOUDS = {
  behind: [
    { art: wideCloud, ratio: 203 / 433, x: 0.16, y: 0.2, width: 0.4, speed: 0.55 },
    { art: roundCloud, ratio: 261 / 466, x: 0.92, y: 0.38, width: 0.5, speed: 0.7 },
    { art: smallCloud, ratio: 192 / 326, x: 0.06, y: 0.54, width: 0.34, speed: 0.8 },
    { art: wideCloud, ratio: 203 / 433, x: 0.9, y: -0.02, width: 0.42, speed: 0.75 },
    { art: roundCloud, ratio: 261 / 466, x: 0.08, y: -0.2, width: 0.5, speed: 0.8 },
  ],
  front: [
    { art: bigCloud, ratio: 281 / 555, x: 0, y: 0.1, width: 0.62, speed: 1.35 },
    { art: bigCloud, ratio: 281 / 555, x: 1.02, y: -0.28, width: 0.66, speed: 1.4 },
  ],
} as const;

const TITLE_CLEARANCE = 0.2;

type LaunchCloudsProps = {
  depth: keyof typeof CLOUDS;
  layout: LaunchLayout;
  moment: SharedValue<number>;
};

export function LaunchClouds({ depth, layout, moment }: LaunchCloudsProps) {
  const style = useAnimatedStyle(() => ({
    opacity: 1 - share(moment.value, VICTORY.burst, VICTORY.burst + 0.4),
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      {CLOUDS[depth].map((cloud) => (
        <Cloud key={cloud.y} {...cloud} screen={layout.screen} moment={moment} />
      ))}
    </Animated.View>
  );
}

type CloudProps = (typeof CLOUDS)[keyof typeof CLOUDS][number] & {
  screen: LaunchLayout["screen"];
  moment: SharedValue<number>;
};

function Cloud({ art, ratio, x, y, width: widthShare, speed, screen, moment }: CloudProps) {
  const width = widthShare * screen.width;
  const height = width * ratio;
  const style = useAnimatedStyle(() => {
    const middle = y * screen.height + travelled(moment.value) * speed;
    return {
      opacity: share(middle / screen.height, TITLE_CLEARANCE, TITLE_CLEARANCE + 0.1),
      transform: [{ translateY: middle - height / 2 }],
    };
  });
  return (
    <Animated.View
      style={[styles.cloud, { width, height, left: x * screen.width - width / 2 }, style]}
    >
      <Image source={art} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ cloud: { position: "absolute", top: 0 } });
