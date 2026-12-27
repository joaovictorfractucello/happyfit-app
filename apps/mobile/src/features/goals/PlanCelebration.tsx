import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaFrame, useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, spacing } from "../../ui/theme";
import { Celebration } from "../onboarding/Celebration";
import { Guide } from "../onboarding/Guide";
import { IceScenery } from "../onboarding/IceScenery";
import { StepTopBar } from "../onboarding/StepLayout";

const FEET_AT_SCREEN = 0.77;
const GUIDE_SHARE = 0.47;
const HEADER_HEIGHT = 230;
const MAX_TITLE_SCALE = 1.15;

export function PlanCelebration({ onBack, action }: { onBack: () => void; action: ReactNode }) {
  const screen = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const feetY = screen.height * FEET_AT_SCREEN;
  const guideHeight = Math.min(screen.height * GUIDE_SHARE, feetY - insets.top - HEADER_HEIGHT);

  return (
    <View style={styles.screen}>
      <IceScenery screen={screen} feetY={feetY} />
      <Animated.View
        entering={FadeInDown.delay(150).duration(400)}
        style={[styles.guide, { top: feetY - guideHeight }]}
      >
        <Guide pose="celebrating" height={guideHeight} />
        <Celebration />
      </Animated.View>
      <SafeAreaView style={styles.controls} pointerEvents="box-none">
        <View>
          <StepTopBar onBack={onBack} />
          <Animated.View entering={FadeInDown.delay(300).duration(400)}>
            <Text style={styles.title} maxFontSizeMultiplier={MAX_TITLE_SCALE}>
              {"Você\nconseguiu!"}
            </Text>
            <Text style={styles.subtitle} maxFontSizeMultiplier={MAX_TITLE_SCALE}>
              Seu plano ficou pronto.
            </Text>
          </Animated.View>
        </View>
        <Animated.View entering={FadeIn.delay(600).duration(300)}>{action}</Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  guide: { position: "absolute", alignSelf: "center" },
  controls: { flex: 1, justifyContent: "space-between", padding: spacing.lg },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 46,
    lineHeight: 52,
    textAlign: "center",
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.sm,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 25,
    textAlign: "center",
    color: colors.text,
  },
});
