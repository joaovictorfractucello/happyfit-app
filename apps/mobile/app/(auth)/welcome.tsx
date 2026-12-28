import { useCallback, useState, type ReactNode } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { SEA_COLOR, SeaBackdrop } from "../../src/features/auth/AuthScene";
import { EmailSheet, type AuthMode } from "../../src/features/auth/EmailSheet";
import { LegalLinks } from "../../src/features/legal/LegalLinks";
import { Button } from "../../src/ui/Button";
import { Logo } from "../../src/ui/Logo";
import { spacing } from "../../src/ui/theme";

const STAGGER_MS = 70;
const WELCOME_LAND_AT = 0.27;
const BOTTOM_SPACE_RATIO = 0.1;

export default function WelcomeScreen() {
  const { height } = useWindowDimensions();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<AuthMode>("sign-in");
  const closeSheet = useCallback(() => setSheetOpen(false), []);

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
        <Appear order={1}>
          <Button label="Continuar com e-mail" onPress={openSheet} />
        </Appear>
        <Appear order={2}>
          <LegalLinks />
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SEA_COLOR },
  content: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
});
