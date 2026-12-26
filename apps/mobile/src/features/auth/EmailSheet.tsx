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
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { InkProvider, useInk } from "../../ui/ink";
import { fonts, radius, spacing } from "../../ui/theme";
import { useKeyboardHeight } from "../../ui/useKeyboardHeight";
import { CheckEmailForm } from "./CheckEmailForm";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { SheetHeader } from "./SheetHeader";
import { SignInForm } from "./SignInForm";
import { SignUpForm } from "./SignUpForm";

export type AuthMode = "sign-in" | "sign-up" | "forgot-password" | "check-email";
type FormMode = Extract<AuthMode, "sign-in" | "sign-up">;

const DRAWER_EASING = Easing.bezier(0.32, 0.72, 0, 1);
const OPEN_MS = 480;
const CLOSE_MS = 300;
const RESIZE_MS = 280;
const SHADOW_ROOM = 40;
const MIN_HEIGHT_RATIO = 0.66;
const COPY: Record<FormMode, { title: string; subtitle: string; ask: string; other: string }> = {
  "sign-in": {
    title: "Bem-vindo de volta",
    subtitle: "Seu pinguim sentiu sua falta.",
    ask: "Ainda não tem conta?",
    other: "Criar conta",
  },
  "sign-up": {
    title: "Criar conta",
    subtitle: "Leva menos de um minuto.",
    ask: "Já tem conta?",
    other: "Entrar",
  },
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
  const keyboardHeight = useKeyboardHeight();
  const progress = useSharedValue(0);
  const sheetHeight = useSharedValue(windowHeight);
  const [screenFocused, setScreenFocused] = useState(true);
  const active = open && screenFocused;
  const [pendingEmail, setPendingEmail] = useState("");
  const secondary = mode === "forgot-password" || mode === "check-email";
  const backToSignIn = useCallback(() => onModeChange("sign-in"), [onModeChange]);

  function awaitConfirmation(email: string) {
    setPendingEmail(email);
    onModeChange("check-email");
  }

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
      if (secondary) backToSignIn();
      else onClose();
      return true;
    });
    return () => subscription.remove();
  }, [active, secondary, backToSignIn, onClose]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const sheetStyle = useAnimatedStyle(() => {
    const maxHeight = windowHeight - keyboardHeight.value - insets.top - spacing.md;
    return {
      maxHeight,
      minHeight: Math.min(windowHeight * MIN_HEIGHT_RATIO, maxHeight),
      transform: [
        {
          translateY:
            (1 - progress.value) * (sheetHeight.value + SHADOW_ROOM) - keyboardHeight.value,
        },
      ],
    };
  });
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
        style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }, sheetStyle]}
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
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Animated.View key={mode} entering={FadeIn.duration(220)}>
                {mode === "forgot-password" ? <ForgotPasswordForm onBack={backToSignIn} /> : null}
                {mode === "check-email" ? (
                  <CheckEmailForm email={pendingEmail} onBack={backToSignIn} />
                ) : null}
                {mode === "sign-in" || mode === "sign-up" ? (
                  <>
                    <SheetHeader title={COPY[mode].title} subtitle={COPY[mode].subtitle} />
                    {mode === "sign-in" ? (
                      <SignInForm
                        onForgotPassword={() => onModeChange("forgot-password")}
                        onEmailNotVerified={awaitConfirmation}
                      />
                    ) : (
                      <SignUpForm onRegistered={awaitConfirmation} />
                    )}
                    <ModeFooter
                      ask={COPY[mode].ask}
                      action={COPY[mode].other}
                      onPress={() => onModeChange(mode === "sign-in" ? "sign-up" : "sign-in")}
                    />
                  </>
                ) : null}
              </Animated.View>
            </ScrollView>
          </Animated.View>
        </InkProvider>
      </Animated.View>
    </View>
  );
}

function ModeFooter({
  ask,
  action,
  onPress,
}: {
  ask: string;
  action: string;
  onPress: () => void;
}) {
  const ink = useInk();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.footer}>
      <Text style={[styles.footerText, { color: ink.textMuted }]}>
        {ask} <Text style={[styles.footerAction, { color: ink.text }]}>{action}</Text>
      </Text>
    </Pressable>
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
  content: { flexGrow: 1, flexShrink: 1, gap: spacing.md },
  footer: { minHeight: 48, alignItems: "center", justifyContent: "center", marginTop: spacing.sm },
  footerText: { fontFamily: fonts.regular, fontSize: 13 },
  footerAction: { fontFamily: fonts.bold },
  scroll: { flexGrow: 1, flexShrink: 1 },
  scrollContent: { flexGrow: 1, justifyContent: "center" },
  handleArea: { alignItems: "center", paddingTop: spacing.sm + 4, paddingBottom: spacing.md },
  handle: { width: 40, height: 5, borderRadius: radius.pill, backgroundColor: "#C9D4DC" },
});
