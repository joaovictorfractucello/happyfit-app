import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { BottomSheet } from "../../ui/BottomSheet";
import { SheetHeader } from "../../ui/SheetHeader";
import { useInk } from "../../ui/ink";
import { fonts, spacing } from "../../ui/theme";
import { CheckEmailForm } from "./CheckEmailForm";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { SignInForm } from "./SignInForm";
import { SignUpForm } from "./SignUpForm";

export type AuthMode = "sign-in" | "sign-up" | "forgot-password" | "check-email";
type FormMode = Extract<AuthMode, "sign-in" | "sign-up">;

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
  const [pendingEmail, setPendingEmail] = useState("");
  const secondary = mode === "forgot-password" || mode === "check-email";
  const backToSignIn = useCallback(() => onModeChange("sign-in"), [onModeChange]);

  function awaitConfirmation(email: string) {
    setPendingEmail(email);
    onModeChange("check-email");
  }

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      onBack={secondary ? backToSignIn : onClose}
      minHeightRatio={MIN_HEIGHT_RATIO}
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
    </BottomSheet>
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
  footer: { minHeight: 48, alignItems: "center", justifyContent: "center", marginTop: spacing.sm },
  footerText: { fontFamily: fonts.regular, fontSize: 13 },
  footerAction: { fontFamily: fonts.bold },
});
