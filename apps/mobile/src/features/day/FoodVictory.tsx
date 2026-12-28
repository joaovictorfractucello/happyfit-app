import { useState } from "react";
import { StyleSheet, Text, View, type LayoutRectangle } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, spacing } from "../../ui/theme";
import { useCountUp } from "../home/useCountUp";
import { CAMP_START, COUNT_MS } from "./camp-moment";
import { CampScene } from "./CampScene";
import type { Day } from "./day-api";
import { formatInteger } from "./format";
import { GoalReward } from "./GoalReward";
import { PillarButton } from "./PillarButton";
import { useVictoryHaptics } from "./useVictoryHaptics";
import { useVictory } from "./useVictory";
import { share, VICTORY } from "./victory-moment";
import { VictoryTitle } from "./VictoryTitle";

const TITLE = "Prato completo!";
const NUMBER_POP = 0.16;
const NUMBER_POP_SECONDS = 0.4;

type FoodVictoryProps = {
  day: Day;
  visible: boolean;
  xpBefore: number | undefined;
  onLeave: () => void;
};

// Can mount hidden during registration, so the art is already loaded when it shows.
export function FoodVictory({ day, visible, xpBefore, onLeave }: FoodVictoryProps) {
  const insets = useSafeAreaInsets();
  const [sceneReady, setSceneReady] = useState(false);
  const started = visible && sceneReady;
  const { moment } = useVictory(started, { alreadySeen: false, startAt: CAMP_START });
  const formed = useVictory(true);
  const rewardMoment = useDerivedValue(
    () => VICTORY.rewardBar + Math.max(moment.value - VICTORY.burst, 0),
  );
  useVictoryHaptics(started, VICTORY.burst - CAMP_START);
  const [stage, setStage] = useState<LayoutRectangle>();
  const kcal = formatInteger(day.totals.kcal);
  const protein = formatInteger(day.totals.proteinG);

  const kcalStyle = useAnimatedStyle(() => {
    const pop = share(moment.value, VICTORY.burst, VICTORY.burst + NUMBER_POP_SECONDS);
    return { transform: [{ scale: 1 + NUMBER_POP * Math.sin(Math.PI * pop) }] };
  });

  return (
    <View
      style={[styles.root, !started && styles.hidden]}
      pointerEvents={visible ? "auto" : "none"}
      importantForAccessibility={visible ? "auto" : "no-hide-descendants"}
    >
      {stage ? (
        <CampScene stage={stage} moment={moment} onReady={() => setSceneReady(true)} />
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
          accessibilityLabel={`${TITLE} ${kcal} quilocalorias e ${protein} gramas de proteína`}
        >
          <Animated.View style={kcalStyle}>
            <Text style={styles.kcal}>
              <CountedKcal kcal={started ? day.totals.kcal : 0} />
              <Text style={styles.unit}> kcal</Text>
            </Text>
          </Animated.View>
          <Text style={styles.protein}>e {protein} g de proteína</Text>
        </View>
        <View style={styles.stage} onLayout={({ nativeEvent }) => setStage(nativeEvent.layout)} />
        <View style={xpBefore === undefined && styles.hidden}>
          <GoalReward
            pillar="food"
            xpBefore={xpBefore ?? 0}
            moment={rewardMoment}
            release={formed.release}
          />
        </View>
        <PillarButton pillar="food" label="Continuar" onPress={onLeave} />
      </View>
    </View>
  );
}

// Counts on its own so each step does not redraw the whole scene.
function CountedKcal({ kcal }: { kcal: number }) {
  return formatInteger(useCountUp(kcal, COUNT_MS));
}

const TEXT_SHADOW = {
  textShadowColor: "#00000066",
  textShadowOffset: { width: 0, height: 2 },
  textShadowRadius: 8,
};

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
    backgroundColor: colors.background,
  },
  hidden: { opacity: 0 },
  content: { flex: 1, gap: spacing.sm, paddingHorizontal: spacing.lg - 4 },
  kcal: {
    fontFamily: fonts.extraBold,
    fontSize: 44,
    lineHeight: 50,
    letterSpacing: -1.5,
    textAlign: "center",
    color: colors.text,
    fontVariant: ["tabular-nums"],
    ...TEXT_SHADOW,
  },
  unit: { fontSize: 28, letterSpacing: -0.5 },
  protein: {
    fontFamily: fonts.bold,
    fontSize: 18,
    textAlign: "center",
    color: colors.text,
    ...TEXT_SHADOW,
  },
  stage: { flex: 1, marginBottom: spacing.md },
});
