import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Polygon, RadialGradient, Stop } from "react-native-svg";
import { Penguin } from "../penguin/Penguin";
import { EGG_FRAMES, EGG_SPRITE_ASPECT_RATIO, SHELL_BOTTOM, SHELL_TOP } from "./egg-sprites";

const SHAKE_MS = 700;
const SHAKE_STEPS = 12;
const BREAK_MS = 450;
const REVEAL_AFTER_BREAK_MS = 450;
const RAY_COUNT = 14;
const RAY_TURN_MS = 24000;
const SHARD_COUNT = 14;
const EGG_CENTER_Y = 0.57;
const WARM_LIGHT = "#FFF3D1";
const GOLD = "#FFD66B";

type HatchingProps = { width: number; penguinSize: number; onHatched: () => void };

export function Hatching({ width, penguinSize, onHatched }: HatchingProps) {
  const reducedMotion = useReducedMotion();
  const height = width * EGG_SPRITE_ASPECT_RATIO;
  const shake = useSharedValue(0);
  const innerGlow = useSharedValue(0);
  const broken = useSharedValue(0);
  const flash = useSharedValue(0);
  const light = useSharedValue(0);
  const turn = useSharedValue(0);
  const born = useSharedValue(0);
  const onHatchedRef = useRef(onHatched);
  onHatchedRef.current = onHatched;

  function notifyHatched() {
    onHatchedRef.current();
  }

  useEffect(() => {
    const breakAt = reducedMotion ? 150 : SHAKE_MS;
    const buzz = (delay: number, feedback: () => Promise<void>) =>
      setTimeout(() => void feedback(), delay);
    const timers = [
      buzz(0, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
      buzz(breakAt * 0.4, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
      buzz(breakAt * 0.75, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
      buzz(breakAt, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
      buzz(breakAt + 300, () =>
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
      ),
    ];

    if (!reducedMotion) {
      shake.value = withSequence(
        ...Array.from({ length: SHAKE_STEPS }, (_, index) => {
          const amplitude = 3 + (index / SHAKE_STEPS) * 12;
          return withTiming(index % 2 === 0 ? -amplitude : amplitude, {
            duration: SHAKE_MS / (SHAKE_STEPS + 1),
          });
        }),
        withTiming(0, { duration: SHAKE_MS / (SHAKE_STEPS + 1) }),
      );
      turn.value = withRepeat(
        withTiming(360, { duration: RAY_TURN_MS, easing: Easing.linear }),
        -1,
      );
    }
    innerGlow.value = withTiming(1, { duration: breakAt, easing: Easing.in(Easing.quad) });
    flash.value = withDelay(
      breakAt,
      withSequence(withTiming(1, { duration: 90 }), withTiming(0, { duration: 500 })),
    );
    broken.value = withDelay(
      breakAt,
      withTiming(1, { duration: BREAK_MS, easing: Easing.out(Easing.cubic) }),
    );
    light.value = withDelay(
      breakAt,
      withTiming(1, { duration: 700, easing: Easing.out(Easing.back(1.6)) }),
    );
    born.value = withDelay(breakAt + 60, withSpring(1, { damping: 11, stiffness: 180 }));
    const revealed = setTimeout(notifyHatched, breakAt + REVEAL_AFTER_BREAK_MS);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(revealed);
    };
  }, []);

  const eggCenter = { x: width / 2, y: height * EGG_CENTER_Y };
  const penguinCenter = { x: width / 2, y: height - penguinSize / 2 };
  const raysSize = penguinSize * 2.4;
  const haloSize = penguinSize * 1.3;
  const flashSize = width * 4;
  const eggGlowSize = width * 1.8;

  const wholeStyle = useAnimatedStyle(() => ({
    opacity: broken.value > 0 ? 0 : 1,
    transform: [{ rotate: `${shake.value}deg` }],
  }));
  const eggGlowStyle = useAnimatedStyle(() => ({
    opacity: broken.value > 0 ? 1 - broken.value : innerGlow.value,
    transform: [{ scale: 0.6 + innerGlow.value * 0.5 }],
  }));
  const topShellStyle = useAnimatedStyle(() => ({
    opacity: 1 - broken.value,
    transform: [
      { translateX: -broken.value * width * 0.6 },
      { translateY: -broken.value * height * 0.7 },
      { rotate: `${-broken.value * 70}deg` },
    ],
  }));
  const bottomShellStyle = useAnimatedStyle(() => ({
    opacity: 1 - broken.value,
    transform: [
      { translateX: broken.value * width * 0.45 },
      { translateY: broken.value * height * 0.35 },
      { rotate: `${broken.value * 40}deg` },
    ],
  }));
  const shellsStyle = useAnimatedStyle(() => ({ opacity: broken.value > 0 ? 1 : 0 }));
  const raysStyle = useAnimatedStyle(() => ({
    opacity: light.value,
    transform: [{ rotate: `${turn.value}deg` }, { scale: 0.3 + light.value * 0.7 }],
  }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: light.value,
    transform: [{ scale: 0.5 + light.value * 0.5 }],
  }));
  const flashStyle = useAnimatedStyle(() => ({
    opacity: flash.value,
    transform: [{ scale: 0.4 + flash.value * 0.6 }],
  }));
  const penguinStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, born.value * 4),
    transform: [
      { translateY: (1 - born.value) * penguinSize * 0.25 },
      { scale: 0.4 + born.value * 0.6 },
    ],
  }));

  return (
    <View style={{ width, height }}>
      <Centered at={penguinCenter} size={raysSize} style={raysStyle}>
        <Sunburst size={raysSize} />
      </Centered>
      <Centered at={penguinCenter} size={haloSize} style={haloStyle}>
        <Glow size={haloSize} id="halo" opacity={0.95} />
      </Centered>
      <Centered at={eggCenter} size={eggGlowSize} style={eggGlowStyle}>
        <Glow size={eggGlowSize} id="egg-glow" opacity={0.9} />
      </Centered>

      <Animated.View style={[StyleSheet.absoluteFill, wholeStyle, { transformOrigin: "bottom" }]}>
        <Image source={EGG_FRAMES[EGG_FRAMES.length - 1]} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, shellsStyle]}>
        <Animated.View style={[StyleSheet.absoluteFill, bottomShellStyle]}>
          <Image source={SHELL_BOTTOM} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, topShellStyle]}>
          <Image source={SHELL_TOP} style={StyleSheet.absoluteFill} />
        </Animated.View>
      </Animated.View>

      <Animated.View
        style={[
          styles.layer,
          { left: (width - penguinSize) / 2, top: height - penguinSize },
          penguinStyle,
        ]}
      >
        <Penguin mood="dance" size={penguinSize} />
      </Animated.View>

      {!reducedMotion &&
        Array.from({ length: SHARD_COUNT }, (_, index) => (
          <Shard
            key={index}
            index={index}
            progress={broken}
            reach={width * 1.3}
            center={eggCenter}
          />
        ))}

      <Centered at={eggCenter} size={flashSize} style={flashStyle}>
        <Glow size={flashSize} id="flash" opacity={1} />
      </Centered>
    </View>
  );
}

type CenteredProps = {
  at: { x: number; y: number };
  size: number;
  style: ReturnType<typeof useAnimatedStyle>;
  children: React.ReactNode;
};

function Centered({ at, size, style, children }: CenteredProps) {
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.layer,
        { width: size, height: size, left: at.x - size / 2, top: at.y - size / 2 },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

function Glow({ size, id, opacity }: { size: number; id: string; opacity: number }) {
  const radius = size / 2;
  return (
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id={id} cx={radius} cy={radius} r={radius} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={opacity} />
          <Stop offset="0.35" stopColor={WARM_LIGHT} stopOpacity={opacity * 0.6} />
          <Stop offset="1" stopColor={WARM_LIGHT} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={radius} cy={radius} r={radius} fill={`url(#${id})`} />
    </Svg>
  );
}

function Sunburst({ size }: { size: number }) {
  const radius = size / 2;
  const halfWidth = Math.PI / RAY_COUNT / 2.2;
  const rays = Array.from({ length: RAY_COUNT }, (_, index) => {
    const angle = (index / RAY_COUNT) * Math.PI * 2;
    const point = (offset: number) =>
      `${radius + Math.cos(angle + offset) * radius},${radius + Math.sin(angle + offset) * radius}`;
    return `${radius},${radius} ${point(-halfWidth)} ${point(halfWidth)}`;
  });
  return (
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id="rays" cx={radius} cy={radius} r={radius} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={WARM_LIGHT} stopOpacity={0.75} />
          <Stop offset="0.5" stopColor={WARM_LIGHT} stopOpacity={0.3} />
          <Stop offset="1" stopColor={WARM_LIGHT} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {rays.map((points, index) => (
        <Polygon key={index} points={points} fill="url(#rays)" />
      ))}
    </Svg>
  );
}

type ShardProps = {
  index: number;
  progress: SharedValue<number>;
  reach: number;
  center: { x: number; y: number };
};

function Shard({ index, progress, reach, center }: ShardProps) {
  const angle = (index / SHARD_COUNT) * Math.PI * 2 + (index % 3) * 0.2;
  const distance = reach * (0.7 + (index % 4) * 0.15);
  const size = 6 + (index % 3) * 4;
  const style = useAnimatedStyle(() => ({
    opacity: progress.value > 0 ? 1 - progress.value * progress.value : 0,
    transform: [
      { translateX: Math.cos(angle) * distance * progress.value },
      { translateY: Math.sin(angle) * distance * progress.value + progress.value * 30 },
      { rotate: `${45 + progress.value * 180}deg` },
      { scale: 1 - progress.value * 0.4 },
    ],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.shard,
        { width: size, height: size, left: center.x - size / 2, top: center.y - size / 2 },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  layer: { position: "absolute" },
  shard: { position: "absolute", borderRadius: 2, backgroundColor: GOLD },
});
