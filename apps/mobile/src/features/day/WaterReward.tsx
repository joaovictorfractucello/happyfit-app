import { levelFromXp, XP_PER_GOAL, xpToReachLevel, type LevelSummary } from "@happyfit/shared";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { Glyph } from "../home/HomeIcons";
import { useLevels, type Day } from "./day-api";
import { clamp, easeOut, share, VICTORY } from "./victory-moment";

const RISE = 26;
const LIGHT_WATER = "#8AD3F3";

// The levels answer may come before or after today's goal is saved, so today's XP is taken out.
export function useWaterXpBeforeToday(day: Day | undefined) {
  const { data: levels } = useLevels();
  const [seen, setSeen] = useState<LevelSummary>();
  const [waterXp, setWaterXp] = useState<number>();
  if (day && levels && levels !== seen) {
    setSeen(levels);
    setWaterXp(Math.max(levels.waterXp - day.xp.water, 0));
  }
  return waterXp;
}

function levelShare(xp: number, level: number) {
  const start = xpToReachLevel(level);
  return clamp((xp - start) / (xpToReachLevel(level + 1) - start));
}

type WaterRewardProps = {
  xpBefore: number;
  moment: SharedValue<number>;
  release: SharedValue<number>;
};

export function WaterReward({ xpBefore, moment, release }: WaterRewardProps) {
  const xp = xpBefore + XP_PER_GOAL;
  const level = levelFromXp(xp);
  const from = levelShare(xpBefore, level);
  const to = levelShare(xp, level);

  const rewardStyle = useAnimatedStyle(() => {
    const shown = easeOut(share(moment.value, VICTORY.reward, VICTORY.reward + 0.45));
    return {
      opacity: shown * clamp(release.value),
      transform: [{ translateY: (1 - shown) * RISE }],
    };
  });
  const barStyle = useAnimatedStyle(() => {
    const filled = easeOut(share(moment.value, VICTORY.rewardBar, VICTORY.rewardBar + 0.9));
    return { width: `${(from + (to - from) * filled) * 100}%` };
  });

  return (
    <Animated.View style={[styles.reward, rewardStyle]}>
      <View style={styles.row} accessible>
        <Glyph name="drop" color={LIGHT_WATER} size={38} />
        <View style={styles.texts}>
          <Text style={styles.level}>Água · nível {level}</Text>
          <Text style={styles.missing}>
            faltam {xpToReachLevel(level + 1) - xp} XP para o {level + 1}
          </Text>
        </View>
        <Text style={styles.xp}>+{XP_PER_GOAL} XP</Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.bar, barStyle]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  reward: { gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  texts: { flex: 1 },
  level: { fontFamily: fonts.extraBold, fontSize: 20, color: colors.text },
  missing: { fontFamily: fonts.semiBold, fontSize: 15, color: "#CBE8F7" },
  xp: { fontFamily: fonts.extraBold, fontSize: 28, letterSpacing: -0.5, color: colors.text },
  track: {
    height: 14,
    marginBottom: spacing.sm,
    overflow: "hidden",
    borderRadius: radius.pill,
    backgroundColor: "#06304F",
  },
  bar: { height: "100%", borderRadius: radius.pill, backgroundColor: LIGHT_WATER },
});
