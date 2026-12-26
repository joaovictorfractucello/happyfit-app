import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors } from "../../ui/theme";
import { ramp } from "../hatch/timeline";
import { SplashLogo } from "./SplashLogo";
import { EXIT_MS, FLASH, INTRO_MS, REVEAL_MS, ZOOM_MS } from "./timeline";

const SKIP_MS = 200;
const REDUCED_MOTION = { holdMs: 700, fadeMs: 250 };

type AnimatedSplashProps = { ready: boolean; onFinish: () => void };

export function AnimatedSplash({ ready, onFinish }: AnimatedSplashProps) {
  const reducedMotion = useReducedMotion();
  const [drawn, setDrawn] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const intro = useSharedValue(reducedMotion ? INTRO_MS : 0);
  const exit = useSharedValue(0);
  const opacity = useSharedValue(1);

  const leaving = introDone && ready;

  useEffect(() => {
    if (!drawn) return;
    SplashScreen.hide();
    intro.value = withTiming(INTRO_MS, { duration: INTRO_MS, easing: Easing.linear });
    const holdMs = reducedMotion ? REDUCED_MOTION.holdMs : INTRO_MS;
    const timer = setTimeout(() => setIntroDone(true), holdMs);
    return () => clearTimeout(timer);
  }, [drawn, intro, reducedMotion]);

  useEffect(() => {
    if (!leaving) return;
    const finish = (finished?: boolean) => {
      "worklet";
      if (finished) scheduleOnRN(onFinish);
    };
    if (reducedMotion) {
      const fade = { duration: REDUCED_MOTION.fadeMs, reduceMotion: ReduceMotion.Never };
      opacity.value = withTiming(0, fade, finish);
    } else {
      exit.value = withTiming(EXIT_MS, { duration: EXIT_MS, easing: Easing.linear }, finish);
    }
  }, [leaving, reducedMotion, onFinish, exit, opacity]);

  function skipIntro() {
    if (introDone) return;
    intro.value = withTiming(INTRO_MS, { duration: SKIP_MS });
    setIntroDone(true);
  }

  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const sceneStyle = useAnimatedStyle(() => ({ opacity: exit.value < ZOOM_MS ? 1 : 0 }));
  const flashStyle = useAnimatedStyle(() => {
    const covered = ramp(exit.value, FLASH.startsAt, FLASH.lasts);
    return { opacity: covered * (1 - ramp(exit.value, ZOOM_MS, REVEAL_MS)) };
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, fadeStyle]} onLayout={() => setDrawn(true)}>
      <Pressable
        accessibilityRole="image"
        accessibilityLabel="HappyFit"
        onPress={skipIntro}
        style={styles.fill}
      >
        <Animated.View style={[styles.scene, sceneStyle]}>
          <SplashLogo intro={intro} exit={exit} />
        </Animated.View>
        <Animated.View style={[styles.flash, flashStyle]} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scene: { flex: 1, overflow: "hidden", backgroundColor: colors.background },
  flash: { ...StyleSheet.absoluteFill, backgroundColor: "#FFFFFF" },
});
