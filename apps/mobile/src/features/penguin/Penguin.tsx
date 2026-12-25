import type { PenguinStage } from "@happyfit/shared";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { STAGE_LOOKS, type StageLook } from "./penguin-stages";

const BREATH_MS = 1800;
const BREATH_EASING = Easing.bezier(0.42, 0, 0.58, 1);
const BREATH_WIDEN = 0.015;
const BREATH_STRETCH = 0.03;
const BLINK_DURATION_MS = 140;
const BLINK_MIN_GAP_MS = 2500;
const BLINK_EXTRA_GAP_MS = 2500;

type PenguinProps = {
  stage: PenguinStage["id"];
  size: number;
  look?: StageLook;
  reactionKey?: number;
};

export function Penguin({ stage, size, look = STAGE_LOOKS[stage], reactionKey = 0 }: PenguinProps) {
  const { source, blinkSource, aspectRatio, heightScale } = look;
  const height = size * heightScale;
  const reducedMotion = useReducedMotion();
  const [blinking, setBlinking] = useState(false);
  const breath = useSharedValue(0);
  const hop = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    breath.value = withRepeat(
      withSequence(
        withTiming(1, { duration: BREATH_MS, easing: BREATH_EASING }),
        withTiming(0, { duration: BREATH_MS, easing: BREATH_EASING }),
      ),
      -1,
    );
  }, [breath, reducedMotion]);

  useEffect(() => {
    let blinkTimer: ReturnType<typeof setTimeout>;
    let reopenTimer: ReturnType<typeof setTimeout>;
    const scheduleBlink = () => {
      blinkTimer = setTimeout(
        () => {
          setBlinking(true);
          reopenTimer = setTimeout(() => {
            setBlinking(false);
            scheduleBlink();
          }, BLINK_DURATION_MS);
        },
        BLINK_MIN_GAP_MS + Math.random() * BLINK_EXTRA_GAP_MS,
      );
    };
    scheduleBlink();
    return () => {
      clearTimeout(blinkTimer);
      clearTimeout(reopenTimer);
    };
  }, []);

  useEffect(() => {
    if (reactionKey === 0 || reducedMotion) return;
    hop.value = withSequence(
      withTiming(-height * 0.06, { duration: 120, easing: Easing.out(Easing.quad) }),
      withSpring(0, { damping: 9, stiffness: 220 }),
    );
  }, [reactionKey, reducedMotion, hop, height]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: hop.value },
      { scaleX: 1 + breath.value * BREATH_WIDEN },
      { scaleY: 1 + breath.value * BREATH_STRETCH },
    ],
  }));

  return (
    <Animated.View style={[styles.fromFeet, animatedStyle]}>
      <Image
        accessibilityLabel={`Pinguim do HappyFit, estágio ${stage}`}
        source={blinking ? blinkSource : source}
        style={{ width: height * aspectRatio, height }}
        contentFit="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ fromFeet: { transformOrigin: "50% 100%" } });
