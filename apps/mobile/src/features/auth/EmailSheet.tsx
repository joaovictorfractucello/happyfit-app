import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  BackHandler,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  FadeIn,
  LinearTransition,
  interpolate,
  useAnimatedKeyboard,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { InkProvider, useInk } from "../../ui/ink";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { SignInForm } from "./SignInForm";
import { SignUpForm } from "./SignUpForm";

export type AuthMode = "sign-in" | "sign-up";

const DRAWER_EASING = Easing.bezier(0.32, 0.72, 0, 1);
const OPEN_MS = 480;
const CLOSE_MS = 300;
const RESIZE_MS = 280;
const SHADOW_ROOM = 40;
const SWITCH_PADDING = 4;
const MODES: AuthMode[] = ["sign-in", "sign-up"];
const MODE_LABELS: Record<AuthMode, string> = { "sign-in": "Entrar", "sign-up": "Criar conta" };
const MODE_SUBTITLES: Record<AuthMode, string> = {
  "sign-in": "Bem-vindo de volta. Seu pinguim sentiu sua falta.",
  "sign-up": "Leva menos de um minuto.",
};

type EmailSheetProps = {
  open: boolean;
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
};

export function EmailSheet({ open, mode, onModeChange, onClose }: EmailSheetProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const keyboard = useAnimatedKeyboard();
  const progress = useSharedValue(0);
  const sheetHeight = useSharedValue(windowHeight);
  const [screenFocused, setScreenFocused] = useState(true);
  const active = open && screenFocused;

  useFocusEffect(
    useCallback(() => {
      setScreenFocused(true);
      return () => setScreenFocused(false);
    }, []),
  );

  useEffect(() => {
    progress.value = withTiming(open ? 1 : 0, {
      duration: open ? OPEN_MS : CLOSE_MS,
      easing: DRAWER_EASING,
    });
    if (!open) Keyboard.dismiss();
  }, [open, progress]);

  useEffect(() => {
    if (!active) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [active, onClose]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const sheetStyle = useAnimatedStyle(() => ({
    maxHeight: windowHeight - keyboard.height.value - insets.top - spacing.md,
    transform: [
      {
        translateY:
          (1 - progress.value) * (sheetHeight.value + SHADOW_ROOM) - keyboard.height.value,
      },
    ],
  }));
  const contentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.4, 1], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(progress.value, [0.4, 1], [12, 0], Extrapolation.CLAMP) },
    ],
  }));

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={open ? "auto" : "none"}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
    >
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
        />
      </Animated.View>

      <Animated.View
        accessibilityViewIsModal
        layout={LinearTransition.duration(RESIZE_MS).easing(DRAWER_EASING)}
        onLayout={(event) => {
          sheetHeight.value = event.nativeEvent.layout.height;
        }}
        style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }, sheetStyle]}
      >
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          style={styles.handleArea}
        >
          <View style={styles.handle} />
        </Pressable>

        <InkProvider tone="light">
          <Animated.View style={[styles.content, contentStyle]}>
            <ModeSwitch mode={mode} onChange={onModeChange} />
            <Subtitle text={MODE_SUBTITLES[mode]} />
            <ScrollView
              style={styles.scroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Animated.View key={mode} entering={FadeIn.duration(220)}>
                {mode === "sign-in" ? <SignInForm /> : <SignUpForm />}
              </Animated.View>
            </ScrollView>
          </Animated.View>
        </InkProvider>
      </Animated.View>
    </View>
  );
}

function Subtitle({ text }: { text: string }) {
  const ink = useInk();
  return <Text style={[styles.subtitle, { color: ink.textMuted }]}>{text}</Text>;
}

function ModeSwitch({ mode, onChange }: { mode: AuthMode; onChange: (mode: AuthMode) => void }) {
  const ink = useInk();
  const [width, setWidth] = useState(0);
  const position = useSharedValue(mode === "sign-in" ? 0 : 1);
  const segmentWidth = (width - SWITCH_PADDING * 2) / 2;

  useEffect(() => {
    position.value = withTiming(mode === "sign-in" ? 0 : 1, {
      duration: RESIZE_MS,
      easing: DRAWER_EASING,
    });
  }, [mode, position]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value * segmentWidth }],
  }));

  return (
    <View
      accessibilityRole="tablist"
      style={styles.switch}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 ? (
        <Animated.View style={[styles.pill, { width: segmentWidth }, pillStyle]} />
      ) : null}
      {MODES.map((option) => {
        const selected = option === mode;
        return (
          <Pressable
            key={option}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            style={styles.segment}
          >
            <Text
              style={[
                styles.segmentLabel,
                { color: selected ? ink.text : ink.textMuted },
                selected && styles.segmentLabelSelected,
              ]}
            >
              {MODE_LABELS[option]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(2, 10, 16, 0.6)" },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: "#000000",
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -8 },
    elevation: 16,
  },
  content: { flexShrink: 1, gap: spacing.md },
  subtitle: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  switch: {
    flexDirection: "row",
    padding: SWITCH_PADDING,
    borderRadius: radius.pill,
    backgroundColor: "#EEF3F7",
  },
  pill: {
    position: "absolute",
    top: SWITCH_PADDING,
    bottom: SWITCH_PADDING,
    left: SWITCH_PADDING,
    borderRadius: radius.pill,
    backgroundColor: "#FFFFFF",
    shadowColor: colors.night,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  segment: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center" },
  segmentLabel: { fontFamily: fonts.semiBold, fontSize: 15 },
  segmentLabelSelected: { fontFamily: fonts.bold },
  handleArea: { alignItems: "center", paddingTop: spacing.sm + 4, paddingBottom: spacing.md },
  handle: { width: 40, height: 5, borderRadius: radius.pill, backgroundColor: "#C9D4DC" },
});
