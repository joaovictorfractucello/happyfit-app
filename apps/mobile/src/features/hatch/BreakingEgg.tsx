import { Image } from "expo-image";
import { StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  type SharedValue,
} from "react-native-reanimated";
import {
  EGG_CENTER_Y,
  EGG_SPRITE_ASPECT_RATIO,
  FULLY_CRACKED,
  SHELL_BOTTOM,
  SHELL_TOP,
} from "./egg-sprites";
import { Light } from "./light";
import { RARITY_LOOKS } from "./rarity";
import { easeOut, ramp, SHAKE_STEP_MS } from "./timeline";

const SHELLS_FLY_MS = 450;

type BreakingEggProps = { width: number; breakAt: number; clock: SharedValue<number> };

export function BreakingEgg({ width, breakAt, clock }: BreakingEggProps) {
  const height = width * EGG_SPRITE_ASPECT_RATIO;
  const broken = useDerivedValue(() => easeOut(ramp(clock.value, breakAt, SHELLS_FLY_MS)));

  const wholeStyle = useAnimatedStyle(() => {
    const swing = Math.sin((clock.value / SHAKE_STEP_MS) * Math.PI);
    const amplitude = 3 + ramp(clock.value, 0, breakAt) * 12;
    return {
      opacity: clock.value < breakAt ? 1 : 0,
      transform: [{ rotate: `${-swing * amplitude}deg` }],
    };
  });
  const glowStyle = useAnimatedStyle(() => {
    const charge = ramp(clock.value, 0, breakAt) ** 2;
    return {
      opacity: clock.value < breakAt ? charge : 1 - broken.value,
      transform: [{ scale: 0.6 + charge * 0.5 }],
    };
  });
  const topShellStyle = useAnimatedStyle(() => ({
    opacity: clock.value < breakAt ? 0 : 1 - broken.value,
    transform: [
      { translateX: -broken.value * width * 0.6 },
      { translateY: -broken.value * height * 0.7 },
      { rotate: `${-broken.value * 70}deg` },
    ],
  }));
  const bottomShellStyle = useAnimatedStyle(() => ({
    opacity: clock.value < breakAt ? 0 : 1 - broken.value,
    transform: [
      { translateX: broken.value * width * 0.45 },
      { translateY: broken.value * height * 0.35 },
      { rotate: `${broken.value * 40}deg` },
    ],
  }));

  return (
    <>
      <Light
        shape="glow"
        color={RARITY_LOOKS.common.light}
        at={{ x: width / 2, y: height * EGG_CENTER_Y }}
        width={width * 2.6}
        style={glowStyle}
      />
      <Animated.View style={[StyleSheet.absoluteFill, styles.fromBase, wholeStyle]}>
        <Image source={FULLY_CRACKED} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, bottomShellStyle]}>
        <Image source={SHELL_BOTTOM} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, topShellStyle]}>
        <Image source={SHELL_TOP} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({ fromBase: { transformOrigin: "50% 100%" } });
