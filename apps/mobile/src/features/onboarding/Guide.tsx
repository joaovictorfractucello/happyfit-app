import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import waving from "../../../assets/onboarding/guia-acenando.webp";
import pointing from "../../../assets/onboarding/guia-apontando.webp";
import celebrating from "../../../assets/onboarding/guia-comemorando.webp";
import thinking from "../../../assets/onboarding/guia-pensando.webp";

const POSES = {
  waving: { source: waving, aspectRatio: 607 / 880 },
  thinking: { source: thinking, aspectRatio: 524 / 880 },
  pointing: { source: pointing, aspectRatio: 688 / 880 },
  celebrating: { source: celebrating, aspectRatio: 650 / 880 },
} as const;

const BREATH_MS = 1800;
const BREATH_STRETCH = 0.02;

type GuideProps = { pose: keyof typeof POSES; height: number };

export function Guide({ pose, height }: GuideProps) {
  const { source, aspectRatio } = POSES[pose];
  const reducedMotion = useReducedMotion();
  const breath = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    const easing = Easing.inOut(Easing.quad);
    breath.value = withRepeat(withTiming(1, { duration: BREATH_MS, easing }), -1, true);
  }, [breath, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: 1 + breath.value * BREATH_STRETCH }],
  }));

  return (
    <Animated.View
      style={[styles.fromFeet, animatedStyle]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Image source={source} style={{ width: height * aspectRatio, height }} contentFit="contain" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ fromFeet: { transformOrigin: "50% 100%" } });
