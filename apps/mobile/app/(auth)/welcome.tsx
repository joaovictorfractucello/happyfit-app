import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Alert, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { SEA_COLOR, SeaBackdrop } from "../../src/features/auth/AuthScene";
import { EmailSheet, type AuthMode } from "../../src/features/auth/EmailSheet";
import { readLastSignIn, type SignInMethod } from "../../src/features/auth/last-sign-in";
import { GitHubIcon, GoogleIcon, MailIcon } from "../../src/features/auth/ProviderIcons";
import { Logo } from "../../src/ui/Logo";
import { colors, fonts, radius, spacing } from "../../src/ui/theme";

const STAGGER_MS = 70;
const WELCOME_LAND_AT = 0.27;
const BOTTOM_SPACE_RATIO = 0.1;

function announceSoon(feature: string) {
  Alert.alert("Em breve", `${feature} ainda está sendo feito.`);
}

export default function WelcomeScreen() {
  const { height } = useWindowDimensions();
  const { sheet } = useLocalSearchParams<{ sheet?: string }>();
  const [lastMethod, setLastMethod] = useState<SignInMethod | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<AuthMode>("sign-in");
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  useEffect(() => {
    void readLastSignIn().then(setLastMethod);
  }, []);

  useEffect(() => {
    if (sheet !== "sign-in" && sheet !== "sign-up") return;
    setSheetMode(sheet);
    setSheetOpen(true);
  }, [sheet]);

  function openSheet() {
    setSheetMode("sign-in");
    setSheetOpen(true);
  }

  return (
    <View style={styles.screen}>
      <SeaBackdrop landAt={WELCOME_LAND_AT} />
      <SafeAreaView
        importantForAccessibility={sheetOpen ? "no-hide-descendants" : "auto"}
        accessibilityElementsHidden={sheetOpen}
        style={[styles.content, { paddingBottom: height * BOTTOM_SPACE_RATIO }]}
      >
        <Appear order={0}>
          <Logo />
        </Appear>

        <View style={styles.actions}>
          <Appear order={1}>
            <ProviderButton
              label="Continuar com Google"
              icon={<GoogleIcon />}
              variant="light"
              lastUsed={lastMethod === "google"}
              onPress={() => announceSoon("O login com Google")}
            />
          </Appear>
          <Appear order={2}>
            <ProviderButton
              label="Continuar com GitHub"
              icon={<GitHubIcon color={colors.text} />}
              variant="dark"
              lastUsed={lastMethod === "github"}
              onPress={() => announceSoon("O login com GitHub")}
            />
          </Appear>
          <Appear order={3}>
            <ProviderButton
              label="Continuar com e-mail"
              icon={<MailIcon color={colors.text} />}
              variant="plain"
              lastUsed={lastMethod === "email"}
              onPress={openSheet}
            />
          </Appear>
        </View>

        <Appear order={4}>
          <View style={styles.legal}>
            <Text
              style={styles.legalLink}
              onPress={() => announceSoon("A política de privacidade")}
            >
              Política de privacidade
            </Text>
            <Text style={styles.legalDot}>·</Text>
            <Text style={styles.legalLink} onPress={() => announceSoon("Os termos de uso")}>
              Termos de uso
            </Text>
          </View>
        </Appear>
      </SafeAreaView>

      <EmailSheet
        open={sheetOpen}
        mode={sheetMode}
        onModeChange={setSheetMode}
        onClose={closeSheet}
      />
    </View>
  );
}

function Appear({ order, children }: { order: number; children: ReactNode }) {
  return (
    <Animated.View entering={FadeInDown.delay(order * STAGGER_MS).duration(320)}>
      {children}
    </Animated.View>
  );
}

type ProviderButtonProps = {
  label: string;
  icon: ReactNode;
  variant: "light" | "dark" | "plain";
  lastUsed: boolean;
  onPress: () => void;
};

function ProviderButton({ label, icon, variant, lastUsed, onPress }: ProviderButtonProps) {
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={lastUsed ? `${label}, último usado` : label}
        onPress={onPress}
        style={({ pressed }) => [styles.button, styles[variant], pressed && styles.pressed]}
      >
        {icon}
        <Text style={[styles.buttonLabel, variant === "light" && styles.lightLabel]}>{label}</Text>
      </Pressable>
      {lastUsed ? (
        <View style={styles.badge} pointerEvents="none">
          <Text style={styles.badgeText}>Último usado</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SEA_COLOR },
  content: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  actions: { gap: spacing.sm + 4 },
  button: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm + 2,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
  },
  light: { backgroundColor: "#FFFFFF" },
  dark: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
  },
  plain: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  buttonLabel: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  lightLabel: { color: "#1F1F1F" },
  badge: {
    position: "absolute",
    top: -10,
    right: spacing.lg,
    zIndex: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: SEA_COLOR,
    backgroundColor: colors.brand,
  },
  badgeText: { fontFamily: fonts.bold, fontSize: 11, color: colors.onBrand },
  legal: { flexDirection: "row", justifyContent: "center", gap: spacing.sm },
  legalLink: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
  legalDot: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
});
