import { Image } from "expo-image";
import { useEffect, useState } from "react";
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
import SWAY from "../../../assets/penguin/balanco-leve.webp";
import DANCE from "../../../assets/penguin/danca-leve.webp";
import BLINK from "../../../assets/penguin/filhote-piscando.png";
import STILL from "../../../assets/penguin/filhote.png";

const STILL_ASPECT_RATIO = 450 / 577;
const BLINK_DURATION_MS = 140;
const BLINK_MIN_GAP_MS = 2500;
const BLINK_EXTRA_GAP_MS = 2500;

type PenguinProps = {
  mood: "idle" | "sway" | "dance";
  size: number;
  reactionKey?: number;
};

export function Penguin({ mood, size, reactionKey = 0 }: PenguinProps) {
  if (mood === "idle") return <IdlePenguin size={size} reactionKey={reactionKey} />;
  return (
    <Image
      accessibilityLabel="Filhote, o pinguim do HappyFit"
      source={mood === "dance" ? DANCE : SWAY}
      style={{ width: size, height: size }}
      contentFit="contain"
    />
  );
}

function IdlePenguin({ size, reactionKey }: { size: number; reactionKey: number }) {
  const reducedMotion = useReducedMotion();
  const [blinking, setBlinking] = useState(false);
  const breath = useSharedValue(1);
  const hop = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    breath.value = withRepeat(
      withSequence(
        withTiming(1.025, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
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
      withTiming(-size * 0.06, { duration: 120, easing: Easing.out(Easing.quad) }),
      withSpring(0, { damping: 9, stiffness: 220 }),
    );
  }, [reactionKey, reducedMotion, hop, size]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: hop.value }, { scale: breath.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Image
        accessibilityLabel="Filhote, o pinguim do HappyFit"
        source={blinking ? BLINK : STILL}
        style={{ width: size * STILL_ASPECT_RATIO, height: size }}
        contentFit="contain"
      />
    </Animated.View>
  );
}
