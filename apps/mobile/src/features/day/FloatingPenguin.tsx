import { Image } from "expo-image";
import { useEffect } from "react";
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
import floating from "../../../assets/water/pinguim-boia.webp";

const ASPECT_RATIO = 710 / 604;
const HEIGHT_ABOVE_WATER = 0.83;
export const PENGUIN_ABOVE_WATER = HEIGHT_ABOVE_WATER / ASPECT_RATIO;
const ROCK_MS = 2300;
const ROCK_RADIANS = 0.035;
const SPLASH_DIP = 14;

type FloatingPenguinProps = { width: number; reactionKey: number };

export function FloatingPenguin({ width, reactionKey }: FloatingPenguinProps) {
  const aboveWater = width * PENGUIN_ABOVE_WATER;
  const reducedMotion = useReducedMotion();
  const rock = useSharedValue(0);
  const dip = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    const easing = Easing.inOut(Easing.sin);
    rock.value = -1;
    rock.value = withRepeat(withTiming(1, { duration: ROCK_MS, easing }), -1, true);
  }, [rock, reducedMotion]);

  useEffect(() => {
    if (reactionKey === 0 || reducedMotion) return;
    dip.value = withSequence(
      withTiming(SPLASH_DIP, { duration: 130, easing: Easing.out(Easing.quad) }),
      withSpring(0, { damping: 6, stiffness: 160 }),
    );
  }, [reactionKey, reducedMotion, dip]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: dip.value }, { rotate: `${rock.value * ROCK_RADIANS}rad` }],
  }));

  return (
    <Animated.View
      style={[{ marginTop: -aboveWater, transformOrigin: ["50%", aboveWater, 0] }, style]}
    >
      <Image
        source={floating}
        style={{ width, height: width / ASPECT_RATIO }}
        contentFit="contain"
        accessibilityLabel="Pinguim de óculos escuros numa boia"
      />
    </Animated.View>
  );
}
