import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  type SharedValue,
} from "react-native-reanimated";
import fireArt from "../../../assets/food/fire.webp";
import logsArt from "../../../assets/food/logs.webp";
import { fireScale, wave } from "./camp-moment";
import { clamp } from "./victory-moment";

const FLICKERS_PER_LOOP = 97;
const SWELLS_PER_LOOP = 31;

type CampfireProps = { moment: SharedValue<number>; clock: SharedValue<number> };

export function FireGlow({ moment, clock }: CampfireProps) {
  const glowStyle = useAnimatedStyle(() => {
    const heat = fireScale(moment.value);
    const flicker =
      0.07 * wave(clock.value, FLICKERS_PER_LOOP) + 0.08 * wave(clock.value, SWELLS_PER_LOOP);
    return {
      opacity: clamp(heat * 2.4) * (0.85 + flicker),
      transform: [{ scale: 0.55 + heat * 0.5 + flicker * 0.4 }],
    };
  });
  return <Animated.View style={[styles.glow, glowStyle]} />;
}

type BurningProps = Pick<CampfireProps, "moment"> & { onImageLoad: () => void };

export function Campfire({ moment, onImageLoad }: BurningProps) {
  const reducedMotion = useReducedMotion();

  const fireStyle = useAnimatedStyle(() => {
    const scale = fireScale(moment.value);
    return { opacity: clamp(scale * 12), transform: [{ scale: Math.max(scale, 0.01) }] };
  });

  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={styles.shadow} />
      <View style={styles.logs}>
        <Image source={logsArt} style={StyleSheet.absoluteFill} onLoadEnd={onImageLoad} />
      </View>
      <Animated.View style={[styles.fire, fireStyle]}>
        <Image
          source={fireArt}
          style={StyleSheet.absoluteFill}
          autoplay={!reducedMotion}
          onLoadEnd={onImageLoad}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: "absolute",
    left: "32.6%",
    top: "11%",
    width: "100%",
    aspectRatio: 1,
    experimental_backgroundImage:
      "radial-gradient(circle, #FFB45E99 0%, #FF8A3D4D 34%, #FF8A3D00 66%)",
  },
  shadow: {
    position: "absolute",
    left: "60%",
    right: "-4%",
    bottom: "-6%",
    height: "19%",
    experimental_backgroundImage: "radial-gradient(ellipse, #2A184099 0%, #2A184000 68%)",
  },
  logs: { position: "absolute", left: "65.44%", top: "79.33%", width: "34.3%", height: "20.17%" },
  fire: {
    position: "absolute",
    left: "61.73%",
    top: "38.29%",
    width: "41.73%",
    height: "48.21%",
    transformOrigin: "50% 99%",
  },
});
