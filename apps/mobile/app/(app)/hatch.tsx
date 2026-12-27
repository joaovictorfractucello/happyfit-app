import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  ZoomIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import antarctica from "../../assets/hatch/antarctica.jpg";
import { useAccount } from "../../src/features/auth/account";
import { EGG_SPRITE_ASPECT_RATIO } from "../../src/features/hatch/egg-sprites";
import { HATCHLINGS } from "../../src/features/hatch/hatchlings";
import { Hatching } from "../../src/features/hatch/Hatching";
import { useMarkHatched } from "../../src/features/hatch/hatch-store";
import { parseRarity, RARITY_LOOKS, tapPath } from "../../src/features/hatch/rarity";
import { StepButton } from "../../src/features/onboarding/StepButton";
import { colors, fonts, spacing } from "../../src/ui/theme";

const SCENE = { width: 1440, height: 2560 } as const;
const NEST = { x: 0.509, y: 0.818, eggWidth: 0.29, scrimFrom: 0.86 } as const;
const PENGUIN_SCALE = 1.7;
const FOCUS = { centerY: 0.46, scale: 1.25, dim: 0.92, durationMs: 550 } as const;
const TAP_FEEDBACK = [
  Haptics.ImpactFeedbackStyle.Light,
  Haptics.ImpactFeedbackStyle.Medium,
  Haptics.ImpactFeedbackStyle.Heavy,
] as const;
const CENTER_TAP_GAP_MS = 280;
const TITLES_TOP = 0.07;
const REVEAL_TIMEOUT_MS = 2000;
const REVEAL_MS = 180;

export default function HatchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ rarity?: string }>();
  const testedRarity = __DEV__ ? parseRarity(params.rarity) : undefined;
  const rarity = testedRarity ?? "common";
  const path = tapPath(rarity);
  const account = useAccount();
  const { mutate: markAsHatched } = useMarkHatched(account.data?.id);
  const [taps, setTaps] = useState(0);
  const [centered, setCentered] = useState(false);
  const [centerTaps, setCenterTaps] = useState(0);
  const lastCenterTapAt = useRef(0);
  const [born, setBorn] = useState(false);
  const reducedMotion = useReducedMotion();
  const focus = useSharedValue(0);
  const [screenSize, setScreenSize] = useState<{ width: number; height: number } | null>(null);

  const leftNest = taps > TAP_FEEDBACK.length;
  const awaitsCenterTap = centered && centerTaps < path.length;
  const scene = screenSize ? placeScene(screenSize) : null;
  const [backgroundShown, setBackgroundShown] = useState(false);
  const [eggShown, setEggShown] = useState(false);
  const [gaveUpWaiting, setGaveUpWaiting] = useState(false);
  const ready = gaveUpWaiting || (backgroundShown && eggShown);
  const reveal = useSharedValue(0);

  useEffect(() => {
    const timer = setTimeout(() => setGaveUpWaiting(true), REVEAL_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready) reveal.value = withTiming(1, { duration: REVEAL_MS });
  }, [ready, reveal]);

  const revealStyle = useAnimatedStyle(() => ({ opacity: reveal.value }));

  function measure(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setScreenSize({ width, height });
  }

  function tapEgg() {
    if (awaitsCenterTap) tapCenteredEgg();
    if (leftNest) return;
    const feedback = TAP_FEEDBACK[taps];
    if (feedback) void Haptics.impactAsync(feedback);
    else focusOnEgg();
    setTaps(taps + 1);
  }

  function tapCenteredEgg() {
    const now = Date.now();
    if (now - lastCenterTapAt.current < CENTER_TAP_GAP_MS) return;
    lastCenterTapAt.current = now;
    setCenterTaps(centerTaps + 1);
  }

  function arriveAtCenter() {
    lastCenterTapAt.current = Date.now();
    setCentered(true);
  }

  function focusOnEgg() {
    void Haptics.selectionAsync();
    focus.value = withTiming(
      1,
      {
        duration: reducedMotion ? 150 : FOCUS.durationMs,
        easing: Easing.inOut(Easing.cubic),
      },
      (finished) => {
        if (finished) scheduleOnRN(arriveAtCenter);
      },
    );
  }

  const dimStyle = useAnimatedStyle(() => ({ opacity: focus.value * FOCUS.dim }));
  const focusStyle = useAnimatedStyle(() => {
    if (!scene) return {};
    return {
      transform: [
        { translateX: focus.value * scene.focusShift.x },
        { translateY: focus.value * scene.focusShift.y },
        { scale: 1 + focus.value * (FOCUS.scale - 1) },
      ],
    };
  });

  const finishHatching = useCallback(() => {
    if (!testedRarity) markAsHatched();
    setBorn(true);
  }, [markAsHatched, testedRarity]);

  return (
    <View style={styles.screen} onLayout={measure}>
      <Animated.View
        style={[StyleSheet.absoluteFill, revealStyle]}
        pointerEvents={ready ? "auto" : "none"}
      >
        {scene ? (
          <>
            <Image
              source={antarctica}
              style={scene.background}
              contentFit="fill"
              onDisplay={() => setBackgroundShown(true)}
            />
            <Svg style={[styles.scrim, { top: scene.scrimTop }]} pointerEvents="none">
              <Defs>
                <LinearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={colors.background} stopOpacity={0} />
                  <Stop offset="0.5" stopColor={colors.background} stopOpacity={0.85} />
                  <Stop offset="1" stopColor={colors.background} stopOpacity={0.95} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#scrim)" />
            </Svg>
            <Animated.View pointerEvents="none" style={[styles.dim, dimStyle]} />
            <Animated.View
              pointerEvents="none"
              importantForAccessibility={born ? "auto" : "no-hide-descendants"}
              style={[styles.egg, scene.egg, focusStyle]}
            >
              <Hatching
                width={scene.eggWidth}
                penguinSize={scene.eggWidth * PENGUIN_SCALE}
                rarity={rarity}
                crackStage={Math.min(taps, TAP_FEEDBACK.length)}
                leftNest={leftNest}
                centered={centered}
                centerTaps={centerTaps}
                path={path}
                onEggShown={() => setEggShown(true)}
                onHatched={finishHatching}
              />
            </Animated.View>
          </>
        ) : null}

        <SafeAreaView style={styles.overlay} pointerEvents="box-none">
          <View style={{ paddingTop: (screenSize?.height ?? 0) * TITLES_TOP }}>
            {born ? (
              <Animated.View key="born" entering={FadeInDown.duration(260)} style={styles.titles}>
                <Text style={styles.kicker}>Novo pinguim desbloqueado</Text>
                <Text style={styles.headline}>{HATCHLINGS[rarity].name}</Text>
                {testedRarity ? (
                  <Animated.Text
                    entering={ZoomIn.delay(200).springify().damping(11)}
                    style={[styles.rarity, { color: RARITY_LOOKS[testedRarity].color }]}
                  >
                    {RARITY_LOOKS[testedRarity].label}
                  </Animated.Text>
                ) : null}
              </Animated.View>
            ) : leftNest ? null : (
              <Animated.View key="egg" exiting={FadeOut.duration(200)} style={styles.titles}>
                <Text style={styles.headline}>Seu ovo chegou!</Text>
                <Text style={styles.lead}>Algo se mexe aí dentro. Toque no ovo para chocar.</Text>
              </Animated.View>
            )}
          </View>

          <View style={styles.bottom}>
            {born ? (
              <Animated.View entering={FadeIn.delay(150).duration(250)} style={styles.action}>
                {testedRarity ? (
                  <StepButton label="Voltar aos testes" onPress={() => router.back()} />
                ) : (
                  <StepButton label="Vamos lá" onPress={() => router.dismissTo("/")} />
                )}
              </Animated.View>
            ) : awaitsCenterTap || !leftNest ? (
              <TapHint label={awaitsCenterTap ? "Toque na tela" : "Toque no ovo"} />
            ) : null}
          </View>
        </SafeAreaView>
        {awaitsCenterTap || !leftNest ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ovo"
            accessibilityHint="Toque para chocar."
            onPress={tapEgg}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
      </Animated.View>
    </View>
  );
}

function placeScene(screen: { width: number; height: number }) {
  const scale = Math.max(screen.width / SCENE.width, screen.height / SCENE.height);
  const width = SCENE.width * scale;
  const height = SCENE.height * scale;
  const left = (screen.width - width) / 2;
  const top = screen.height - height;
  const eggWidth = width * NEST.eggWidth;
  const eggHeight = eggWidth * EGG_SPRITE_ASPECT_RATIO;
  const eggLeft = left + width * NEST.x - eggWidth / 2;
  const eggTop = top + height * NEST.y - eggHeight;
  return {
    background: { position: "absolute", left, top, width, height } as const,
    scrimTop: top + height * NEST.scrimFrom,
    eggWidth,
    egg: { left: eggLeft, top: eggTop, width: eggWidth, height: eggHeight },
    focusShift: {
      x: screen.width / 2 - (eggLeft + eggWidth / 2),
      y: screen.height * FOCUS.centerY - (eggTop + eggHeight / 2),
    },
  };
}

function TapHint({ label }: { label: string }) {
  const reducedMotion = useReducedMotion();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) return;
    pulse.value = withRepeat(
      withSequence(withTiming(0.45, { duration: 700 }), withTiming(1, { duration: 700 })),
      -1,
    );
  }, [pulse, reducedMotion]);

  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));
  return <Animated.Text style={[styles.hint, style]}>{label}</Animated.Text>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  overlay: {
    ...StyleSheet.absoluteFill,
    paddingHorizontal: spacing.lg,
    justifyContent: "space-between",
  },
  scrim: { position: "absolute", left: 0, right: 0, bottom: 0 },
  egg: { position: "absolute" },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: colors.background },
  titles: { gap: spacing.sm },
  headline: {
    fontFamily: fonts.extraBold,
    fontSize: 30,
    lineHeight: 36,
    textAlign: "center",
    color: colors.text,
  },
  lead: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    color: colors.textMuted,
  },
  bottom: { minHeight: 96, justifyContent: "center", paddingBottom: spacing.lg },
  action: { alignSelf: "stretch" },
  kicker: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    textAlign: "center",
    color: colors.brand,
  },
  rarity: {
    fontFamily: fonts.extraBold,
    fontSize: 22,
    letterSpacing: 3,
    textAlign: "center",
    textTransform: "uppercase",
  },
  hint: { fontFamily: fonts.semiBold, fontSize: 16, textAlign: "center", color: colors.brand },
});
