import type { Evolution } from "@happyfit/shared";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { BackHandler, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TapHint } from "../../ui/TapHint";
import { colors, fonts, spacing } from "../../ui/theme";
import { vibrate } from "../../ui/vibrate";
import { CLOCK_MS } from "../hatch/timeline";
import { StepButton } from "../onboarding/StepButton";
import { EVOLUTION_END, EVOLUTION_PULSES, NAMED_AT } from "./evolution-moment";
import { EvolutionScene } from "./EvolutionScene";

const CALM_REVEAL_MS = 400;

type PenguinEvolutionProps = { evolution: Evolution; onLeave: () => void };

export function PenguinEvolution({ evolution, onLeave }: PenguinEvolutionProps) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [size, setSize] = useState<{ width: number; height: number }>();
  const [phase, setPhase] = useState<"waiting" | "evolving" | "evolved">("waiting");
  const clock = useSharedValue(0);
  const time = useSharedValue(0);
  const stopEvolving = useRef<() => void>(undefined);

  useEffect(() => {
    if (reducedMotion) return;
    clock.value = withTiming(CLOCK_MS, { duration: CLOCK_MS, easing: Easing.linear });
  }, [clock, reducedMotion]);

  useEffect(() => () => stopEvolving.current?.(), []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (phase === "evolved") onLeave();
      else finish();
      return true;
    });
    return () => subscription.remove();
  });

  function evolve() {
    if (phase !== "waiting") return;
    setPhase("evolving");
    if (reducedMotion) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      time.value = NAMED_AT;
      const timer = setTimeout(() => setPhase("evolved"), CALM_REVEAL_MS);
      stopEvolving.current = () => clearTimeout(timer);
      return;
    }
    time.value = withTiming(EVOLUTION_END, { duration: EVOLUTION_END, easing: Easing.linear });
    const stopVibrating = vibrate(EVOLUTION_PULSES);
    const timer = setTimeout(() => setPhase("evolved"), NAMED_AT);
    stopEvolving.current = () => {
      stopVibrating();
      clearTimeout(timer);
    };
  }

  function finish() {
    stopEvolving.current?.();
    time.value = EVOLUTION_END;
    setPhase("evolved");
  }

  return (
    <View
      style={styles.screen}
      onLayout={({ nativeEvent }) => setSize(nativeEvent.layout)}
      accessibilityLiveRegion="polite"
    >
      {size ? (
        <EvolutionScene
          evolution={evolution}
          size={size}
          clock={clock}
          time={time}
          calm={reducedMotion}
        />
      ) : null}
      <View
        style={[
          styles.overlay,
          { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.md },
        ]}
        pointerEvents="box-none"
      >
        {phase === "waiting" ? (
          <Animated.View exiting={FadeOut.duration(250)}>
            <Text style={styles.headline}>Seu pinguim está evoluindo!</Text>
          </Animated.View>
        ) : null}
        {phase === "evolved" ? (
          <Animated.View entering={FadeInDown.duration(280)} style={styles.titles}>
            <Text style={styles.kicker}>{evolution.from.name} evoluiu para</Text>
            <Text style={styles.stage}>{evolution.to.name}!</Text>
          </Animated.View>
        ) : null}
        <View style={styles.space} />
        {phase === "waiting" ? <TapHint label="Toque nele" /> : null}
        {phase === "evolved" ? (
          <Animated.View entering={FadeIn.delay(200).duration(250)}>
            <StepButton label="Continuar" onPress={onLeave} />
          </Animated.View>
        ) : null}
      </View>
      {phase === "waiting" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Evoluir o pinguim"
          onPress={evolve}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.background },
  overlay: { ...StyleSheet.absoluteFill, paddingHorizontal: spacing.lg - 4 },
  titles: { gap: 2 },
  headline: {
    fontFamily: fonts.extraBold,
    fontSize: 32,
    lineHeight: 38,
    textAlign: "center",
    color: colors.text,
  },
  kicker: { fontFamily: fonts.bold, fontSize: 20, textAlign: "center", color: colors.level },
  stage: {
    fontFamily: fonts.extraBold,
    fontSize: 52,
    lineHeight: 60,
    letterSpacing: -1,
    textAlign: "center",
    color: colors.text,
  },
  space: { flex: 1 },
});
