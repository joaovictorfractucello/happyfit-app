import type { LevelSummary } from "@happyfit/shared";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { ArcGauge } from "../../ui/ArcGauge";
import { colors, fonts } from "../../ui/theme";
import { Penguin } from "../penguin/Penguin";

const RING_MAX_SIZE = 240;
const RING_SCREEN_SHARE = 0.62;
export const ringSizeFor = (screenWidth: number) =>
  Math.min(screenWidth * RING_SCREEN_SHARE, RING_MAX_SIZE);
const PENGUIN_SHARE = 0.56;
const PENGUIN_BOTTOM_SHARE = 0.14;

type LevelRingProps = { levels?: LevelSummary; reactionKey: number };

export function LevelRing({ levels, reactionKey }: LevelRingProps) {
  const { width } = useWindowDimensions();
  const size = ringSizeFor(width);
  const level = levels?.level ?? 1;
  const missing = levels ? levels.xpForNextLevel - levels.xpIntoLevel : null;

  return (
    <View style={styles.block}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="levelGlow" cx="50%" cy="55%" r="50%">
              <Stop offset="0" stopColor={colors.level} stopOpacity={0.16} />
              <Stop offset="1" stopColor={colors.level} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#levelGlow)" />
        </Svg>
        <ArcGauge
          size={size}
          strokeWidth={10}
          progress={levels ? levels.xpIntoLevel / levels.xpForNextLevel : 0}
          color={colors.level}
          trackColor={colors.line}
        />
        <View style={[styles.penguin, { paddingBottom: size * PENGUIN_BOTTOM_SHARE }]}>
          <Penguin
            stage={levels?.stage.id ?? "filhote"}
            size={size * PENGUIN_SHARE}
            reactionKey={reactionKey}
          />
        </View>
      </View>
      <Text style={styles.title}>
        <Text style={styles.level}>Nível {level}</Text>
        <Text style={styles.stage}> · {levels?.stage.name ?? "Filhote"}</Text>
      </Text>
      <Text style={styles.missing}>
        {missing === null ? " " : `${missing} XP para o nível ${level + 1}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { alignItems: "center", gap: 4 },
  penguin: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "flex-end" },
  title: { marginTop: 12, fontFamily: fonts.extraBold, fontSize: 20, letterSpacing: -0.3 },
  level: { color: colors.level },
  stage: { color: colors.text },
  missing: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
});
