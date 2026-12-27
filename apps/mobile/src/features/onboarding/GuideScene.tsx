import { useState, type ReactNode } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "../../ui/theme";
import { Guide } from "./Guide";
import { IceScenery, type SceneSize } from "./IceScenery";
import { SpeechBubble } from "./SpeechBubble";
import { StepTopBar, type StepProgress } from "./StepLayout";

const FEET_AT_SCREEN = 0.74;
const GUIDE_HEIGHT = 0.34;
const BUBBLE_GAP = 22;
const GUIDE_DELAY_MS = 150;
const GUIDE_FADE_MS = 400;

type GuideSceneProps = {
  pose: "waving" | "pointing";
  text: string;
  action: ReactNode;
  progress?: StepProgress;
  onBack: () => void;
  onSkip?: () => void;
};

export function GuideScene({ pose, text, action, ...topBar }: GuideSceneProps) {
  const [screen, setScreen] = useState<SceneSize | null>(null);

  function measure(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setScreen({ width, height });
  }

  return (
    <View style={styles.screen} onLayout={measure}>
      {screen ? (
        <>
          <IceScenery screen={screen} feetY={screen.height * FEET_AT_SCREEN} />
          <Animated.View
            entering={FadeInDown.delay(GUIDE_DELAY_MS).duration(GUIDE_FADE_MS)}
            style={[styles.guide, { bottom: screen.height * (1 - FEET_AT_SCREEN) }]}
          >
            <SpeechBubble text={text} tail="bottom" />
            <Guide pose={pose} height={screen.height * GUIDE_HEIGHT} />
          </Animated.View>
        </>
      ) : null}
      <SafeAreaView style={styles.controls} pointerEvents="box-none">
        <Animated.View entering={FadeIn.duration(GUIDE_FADE_MS)}>
          <StepTopBar {...topBar} />
        </Animated.View>
        <Animated.View entering={FadeIn.duration(GUIDE_FADE_MS)} style={styles.action}>
          {action}
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  guide: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    alignItems: "center",
    gap: BUBBLE_GAP,
  },
  controls: { flex: 1, justifyContent: "space-between", padding: spacing.lg },
  action: { gap: spacing.sm },
});
