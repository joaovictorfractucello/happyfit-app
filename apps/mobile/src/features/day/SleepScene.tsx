import { Image } from "expo-image";
import { memo, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import sleeper from "../../../assets/sleep/penguin-moon.webp";
import victorySky from "../../../assets/sleep/sky.jpg";
import { colors } from "../../ui/theme";
import { Stars, useSway } from "./AuroraSky";
import { SleepSnores } from "./SleepSnores";
import { clamp, settle, share, VICTORY } from "./victory-moment";
import type { useVictory } from "./useVictory";

const DRIFT_MS = 2600;
const DRIFT_DISTANCE = 10;
const TWINKLE_MS = 1900;
const AURORA_MS = 600;
const DIM_AURORA = 0.35;
const MOON_SIZE = 380;
const GLOW_SIZE = 520;
const DROP_FROM = 320;

const STARS = Array.from({ length: 24 }, () => ({
  left: `${Math.random() * 100}%` as const,
  top: `${Math.random() * 62}%` as const,
  size: 1.6 + Math.random() * 2.6,
}));

export const NightSky = memo(function NightSky({ bright }: { bright: boolean }) {
  const twinkle = useSway(TWINKLE_MS);
  const glow = useSharedValue(bright ? 1 : DIM_AURORA);

  useEffect(() => {
    glow.value = withTiming(bright ? 1 : DIM_AURORA, { duration: AURORA_MS });
  }, [bright, glow]);

  const auroraStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <View style={[StyleSheet.absoluteFill, styles.night]} pointerEvents="none">
      <Animated.View style={[styles.aurora, auroraStyle]}>
        <Image
          source={victorySky}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition="top"
        />
      </Animated.View>
      <View style={[StyleSheet.absoluteFill, styles.fade]} />
      <Stars stars={STARS.slice(0, 12)} twinkle={twinkle} />
      <Stars stars={STARS.slice(12)} twinkle={twinkle} opposite />
    </View>
  );
});

export function VictorySky({ release }: Pick<ReturnType<typeof useVictory>, "release">) {
  const style = useAnimatedStyle(() => ({ opacity: clamp(release.value) }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Image
        source={victorySky}
        style={styles.raised}
        contentFit="cover"
        contentPosition="bottom"
      />
      <View style={[StyleSheet.absoluteFill, styles.floor]} />
    </Animated.View>
  );
}

export function SleepingPenguin({ moment, release }: ReturnType<typeof useVictory>) {
  const drift = useSway(DRIFT_MS);

  const style = useAnimatedStyle(() => {
    const fall = share(moment.value, VICTORY.leap, VICTORY.land);
    const landed = settle(moment.value - VICTORY.leap);
    return {
      opacity: clamp(fall * 4) * clamp(release.value),
      transform: [
        { translateY: interpolate(landed, [0, 1], [-DROP_FROM, 0]) + drift.value * DRIFT_DISTANCE },
        { rotate: `${(drift.value - 0.5) * 0.08}rad` },
      ],
    };
  });

  return (
    <Animated.View style={[styles.sleeper, style]}>
      <View style={styles.glow} />
      <View style={styles.art}>
        <Image
          source={sleeper}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
          accessibilityLabel="Pinguim dormindo numa meia-lua"
        />
        <SleepSnores />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  night: { overflow: "hidden", backgroundColor: "#0B0820" },
  aurora: { position: "absolute", top: 0, left: "-25%", width: "150%", height: "150%" },
  fade: {
    experimental_backgroundImage:
      "linear-gradient(to bottom, #2A1B6000 0%, #2A1B6066 45%, #170F38 78%, #0B1620 100%)",
  },
  raised: { position: "absolute", left: 0, right: 0, top: "-13%", height: "100%" },
  floor: {
    experimental_backgroundImage: `linear-gradient(to bottom, ${colors.background}00 52%, ${colors.background}B3 68%, ${colors.background} 82%)`,
  },
  sleeper: { flex: 1, alignItems: "center", justifyContent: "center" },
  glow: {
    position: "absolute",
    width: GLOW_SIZE,
    height: GLOW_SIZE,
    experimental_backgroundImage: "radial-gradient(circle, #A98BFA66 0%, #A98BFA00 68%)",
  },
  art: { height: "100%", maxHeight: MOON_SIZE, maxWidth: "100%", aspectRatio: 1 },
});
