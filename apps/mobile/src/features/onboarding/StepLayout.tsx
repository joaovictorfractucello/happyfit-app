import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { BACK_BUTTON_EDGE, BackButton } from "../../ui/IconButton";
import { Screen } from "../../ui/Screen";
import { spacing } from "../../ui/theme";
import { ProgressBar } from "./ProgressBar";
import { QuietLink } from "./QuietLink";

const ENTER_MS = 300;

export type StepProgress = { current: number; total: number };

type StepTopBarProps = { progress?: StepProgress; onBack: () => void; onSkip?: () => void };

export function StepTopBar({ progress, onBack, onSkip }: StepTopBarProps) {
  return (
    <View style={styles.topBar}>
      <BackButton onPress={onBack} />
      <View style={styles.progress}>{progress ? <ProgressBar {...progress} /> : null}</View>
      {onSkip ? <QuietLink label="Pular" onPress={onSkip} /> : null}
    </View>
  );
}

type StepLayoutProps = StepTopBarProps & { children: ReactNode; action: ReactNode };

export function StepLayout({ children, action, ...topBar }: StepLayoutProps) {
  return (
    <Animated.View entering={FadeIn.duration(ENTER_MS)} style={styles.screen}>
      <Screen>
        <StepTopBar {...topBar} />
        <View style={styles.body}>{children}</View>
        <View style={styles.action}>{action}</View>
      </Screen>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm + 4,
    marginTop: BACK_BUTTON_EDGE - spacing.lg,
    marginLeft: BACK_BUTTON_EDGE - spacing.lg,
  },
  progress: { flex: 1 },
  body: { flex: 1, gap: spacing.lg },
  action: { gap: spacing.sm },
});
