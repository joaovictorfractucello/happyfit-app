import type { LevelSummary } from "@happyfit/shared";
import { useEffect, useState } from "react";
import { BackHandler, StyleSheet, Text, View, type LayoutRectangle } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { useVictory } from "../day/useVictory";
import { useVictoryHaptics } from "../day/useVictoryHaptics";
import { easeOut, share, VICTORY } from "../day/victory-moment";
import { VictoryTitle } from "../day/VictoryTitle";
import { StepButton } from "../onboarding/StepButton";
import { LAUNCH_START } from "./launch-moment";
import { LaunchScene } from "./LaunchScene";
import { SPACE } from "./LaunchSky";
import { LevelSwap } from "./LevelSwap";

const TITLE = "Subiu de nível!";

type LevelUpProps = { fromLevel: number; levels: LevelSummary; onLeave: () => void };

export function LevelUp({ fromLevel, levels, onLeave }: LevelUpProps) {
  const insets = useSafeAreaInsets();
  const [stage, setStage] = useState<LayoutRectangle>();
  const [sceneReady, setSceneReady] = useState(false);
  const { moment } = useVictory(sceneReady, { alreadySeen: false, startAt: LAUNCH_START });
  const formed = useVictory(true);
  useVictoryHaptics(sceneReady, VICTORY.burst - LAUNCH_START);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onLeave();
      return true;
    });
    return () => subscription.remove();
  }, [onLeave]);

  return (
    <View style={styles.root}>
      <View style={[styles.screen, !sceneReady && styles.hidden]}>
        {stage ? (
          <LaunchScene
            stage={stage}
            levels={{ before: fromLevel, after: levels.level }}
            moment={moment}
            onReady={() => setSceneReady(true)}
          />
        ) : null}
        <View
          style={[
            styles.content,
            { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.md },
          ]}
        >
          <VictoryTitle text={TITLE} {...formed} />
          <View
            accessible
            accessibilityLiveRegion="polite"
            accessibilityLabel={`${TITLE} Nível ${levels.level}`}
          >
            <LevelSwap
              before={`Nível ${fromLevel}`}
              after={`Nível ${levels.level}`}
              pop={0.16}
              textStyle={styles.level}
              moment={moment}
            />
          </View>
          <View style={styles.stage} onLayout={({ nativeEvent }) => setStage(nativeEvent.layout)} />
          <NextLevel levels={levels} moment={moment} />
          <StepButton label="Continuar" onPress={onLeave} />
        </View>
      </View>
    </View>
  );
}

function NextLevel({ levels, moment }: { levels: LevelSummary; moment: SharedValue<number> }) {
  const { level, xpIntoLevel, xpForNextLevel } = levels;
  const barStyle = useAnimatedStyle(() => {
    const filled = easeOut(share(moment.value, VICTORY.burst + 0.1, VICTORY.burst + 0.9));
    return { width: `${(xpIntoLevel / xpForNextLevel) * filled * 100}%` };
  });
  return (
    <View style={styles.next}>
      <View accessible>
        <Text style={styles.account}>Sua conta</Text>
        <Text style={styles.missing}>
          faltam {xpForNextLevel - xpIntoLevel} XP para o nível {level + 1}
        </Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.bar, barStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: SPACE },
  screen: { flex: 1 },
  hidden: { opacity: 0 },
  content: { flex: 1, gap: spacing.sm, paddingHorizontal: spacing.lg - 4 },
  level: {
    fontFamily: fonts.extraBold,
    fontSize: 44,
    lineHeight: 50,
    letterSpacing: -1.5,
    textAlign: "center",
    color: colors.text,
  },
  stage: { flex: 1 },
  next: { gap: 10 },
  account: { fontFamily: fonts.extraBold, fontSize: 20, color: colors.text },
  missing: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.level },
  track: {
    height: 14,
    marginBottom: spacing.sm,
    overflow: "hidden",
    borderRadius: radius.pill,
    backgroundColor: "#1E3A50",
  },
  bar: { height: "100%", borderRadius: radius.pill, backgroundColor: colors.level },
});
