import { Image } from "expo-image";
import { useEffect } from "react";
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
} from "react-native-reanimated";
import { EGG_FRAMES, EGG_SPRITE_ASPECT_RATIO } from "./egg-sprites";

const IDLE_WOBBLE_GAP_MS = 2600;

function idleWobble() {
  return withRepeat(
    withSequence(
      withDelay(IDLE_WOBBLE_GAP_MS, withTiming(-4, { duration: 140 })),
      withTiming(4, { duration: 140 }),
      withTiming(-2, { duration: 120 }),
      withTiming(0, { duration: 120 }),
    ),
    -1,
  );
}

type EggProps = { width: number; stage: number; still: boolean; onShown: () => void };

export function Egg({ width, stage, still, onShown }: EggProps) {
  const reducedMotion = useReducedMotion();
  const tilt = useSharedValue(0);
  const squash = useSharedValue(1);
  const height = width * EGG_SPRITE_ASPECT_RATIO;

  useEffect(() => {
    if (reducedMotion) return;
    tilt.value = idleWobble();
  }, [reducedMotion, tilt]);

  useEffect(() => {
    if (stage === 0 || reducedMotion) return;
    const strength = 1 + stage * 0.35;
    squash.value = withSequence(
      withTiming(1 - 0.06 * strength, { duration: 90, easing: Easing.out(Easing.quad) }),
      withSpring(1, { damping: 7, stiffness: 260 }),
    );
    tilt.value = withSequence(
      withTiming(-6 * strength, { duration: 70 }),
      withTiming(6 * strength, { duration: 90 }),
      withTiming(-3 * strength, { duration: 80 }),
      withTiming(0, { duration: 80 }),
      idleWobble(),
    );
  }, [stage, reducedMotion, squash, tilt]);

  useEffect(() => {
    if (!still) return;
    tilt.value = withTiming(0, { duration: 200 });
    squash.value = withTiming(1, { duration: 200 });
  }, [still, squash, tilt]);

  const eggStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: (1 - squash.value) * height * 0.3 },
      { rotate: `${tilt.value}deg` },
      { scaleY: squash.value },
      { scaleX: 2 - squash.value },
    ],
  }));

  return (
    <Animated.View style={[{ width, height, transformOrigin: "bottom" }, eggStyle]}>
      {EGG_FRAMES.map((frame, index) => (
        <View key={index} style={[StyleSheet.absoluteFill, { opacity: index === stage ? 1 : 0 }]}>
          <Image
            source={frame}
            style={StyleSheet.absoluteFill}
            contentFit="contain"
            onDisplay={index === 0 ? onShown : undefined}
          />
        </View>
      ))}
    </Animated.View>
  );
}
