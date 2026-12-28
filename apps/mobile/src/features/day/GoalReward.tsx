import {
  levelFromXp,
  MAX_DAILY_XP_BY_PILLAR,
  xpToReachLevel,
  type LevelSummary,
} from "@happyfit/shared";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { Glyph } from "../home/HomeIcons";
import { useLevels, type Day } from "./day-api";
import { clamp, easeOut, share, VICTORY } from "./victory-moment";

const RISE = 26;
const PILLARS = {
  food: {
    name: "Alimentação",
    glyph: "cutlery",
    levelKey: "foodXp",
    light: "#FFB27D",
    soft: "#FFDCC4",
    track: "#4A2413",
  },
  water: {
    name: "Água",
    glyph: "drop",
    levelKey: "waterXp",
    light: "#8AD3F3",
    soft: "#CBE8F7",
    track: "#06304F",
  },
  sleep: {
    name: "Sono",
    glyph: "moon",
    levelKey: "sleepXp",
    light: "#C7B8FF",
    soft: "#DDD4FF",
    track: "#1C1140",
  },
} as const;

type Pillar = keyof typeof PILLARS;

// The levels answer may come before or after today's goal is saved, so today's XP is taken out.
export function useXpBeforeToday(day: Day | undefined, pillar: Pillar) {
  const { data: levels } = useLevels();
  const [seen, setSeen] = useState<LevelSummary>();
  const [xpBefore, setXpBefore] = useState<number>();
  if (day && levels && levels !== seen) {
    setSeen(levels);
    setXpBefore(Math.max(levels[PILLARS[pillar].levelKey] - day.xp[pillar], 0));
  }
  return xpBefore;
}

function levelShare(xp: number, level: number) {
  const start = xpToReachLevel(level);
  return clamp((xp - start) / (xpToReachLevel(level + 1) - start));
}

type GoalRewardProps = {
  pillar: Pillar;
  xpBefore: number;
  moment: SharedValue<number>;
  release: SharedValue<number>;
};

export function GoalReward({ pillar, xpBefore, moment, release }: GoalRewardProps) {
  const { name, glyph, light, soft, track } = PILLARS[pillar];
  const earned = MAX_DAILY_XP_BY_PILLAR[pillar];
  const xp = xpBefore + earned;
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
        <Glyph name={glyph} color={light} size={38} />
        <View style={styles.texts}>
          <Text style={styles.level} numberOfLines={1} adjustsFontSizeToFit>
            {name} · nível {level}
          </Text>
          <Text style={[styles.missing, { color: soft }]}>
            faltam {xpToReachLevel(level + 1) - xp} XP para o {level + 1}
          </Text>
        </View>
        <Text style={styles.xp}>+{earned} XP</Text>
      </View>
      <View style={[styles.track, { backgroundColor: track }]}>
        <Animated.View style={[styles.bar, { backgroundColor: light }, barStyle]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  reward: { gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  texts: { flex: 1 },
  level: { fontFamily: fonts.extraBold, fontSize: 20, color: colors.text },
  missing: { fontFamily: fonts.semiBold, fontSize: 15 },
  xp: { fontFamily: fonts.extraBold, fontSize: 28, letterSpacing: -0.5, color: colors.text },
  track: {
    height: 14,
    marginBottom: spacing.sm,
    overflow: "hidden",
    borderRadius: radius.pill,
  },
  bar: { height: "100%", borderRadius: radius.pill },
});
