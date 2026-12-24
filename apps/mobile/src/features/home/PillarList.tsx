import {
  KCAL_TOLERANCE,
  MIN_SLEEP_HOURS,
  PROTEIN_GOAL_SHARE,
  levelFromXp,
  xpToReachLevel,
  type LevelSummary,
} from "@happyfit/shared";
import { StyleSheet, Text, View } from "react-native";
import { ArcGauge } from "../../ui/ArcGauge";
import { colors, fonts } from "../../ui/theme";
import type { Day } from "../day/day-api";
import { formatHours, formatLiters } from "../day/format";
import { Glyph, type GlyphName } from "./HomeIcons";

const RING_SIZE = 56;

type Pillar = {
  name: string;
  glyph: GlyphName;
  color: string;
  note: string;
  todayProgress: number;
  pillarXp: number;
};

const share = (value: number, goal: number) => (goal > 0 ? Math.min(1, value / goal) : 0);

function pillarsOf(day: Day, levels?: LevelSummary): Pillar[] {
  const { totals, goals } = day;
  const kcalProgress =
    totals.kcal > goals.kcal * (1 + KCAL_TOLERANCE)
      ? 0
      : share(totals.kcal, goals.kcal * (1 - KCAL_TOLERANCE));
  return [
    {
      name: "Alimentação",
      glyph: "cutlery",
      color: colors.food,
      note: `${Math.round(totals.proteinG)} de ${goals.proteinG} g de proteína`,
      todayProgress:
        (share(totals.proteinG, goals.proteinG * PROTEIN_GOAL_SHARE) + kcalProgress) / 2,
      pillarXp: levels?.foodXp ?? 0,
    },
    {
      name: "Sono",
      glyph: "moon",
      color: colors.sleep,
      note:
        day.sleepHours === null
          ? "Sono não anotado"
          : `${formatHours(day.sleepHours)} de sono · meta ${MIN_SLEEP_HOURS}h`,
      todayProgress: share(day.sleepHours ?? 0, MIN_SLEEP_HOURS),
      pillarXp: levels?.sleepXp ?? 0,
    },
    {
      name: "Água",
      glyph: "drop",
      color: colors.water,
      note: `${formatLiters(day.waterMl)} de ${formatLiters(goals.waterMl)}${
        day.creatine ? " · creatina" : ""
      }`,
      todayProgress: share(day.waterMl, goals.waterMl),
      pillarXp: levels?.waterXp ?? 0,
    },
  ];
}

export function PillarList({ day, levels }: { day: Day; levels?: LevelSummary }) {
  return (
    <View>
      {pillarsOf(day, levels).map((pillar, index) => (
        <PillarRow key={pillar.name} pillar={pillar} first={index === 0} />
      ))}
    </View>
  );
}

function PillarRow({ pillar, first }: { pillar: Pillar; first: boolean }) {
  const level = levelFromXp(pillar.pillarXp);
  const missing = xpToReachLevel(level + 1) - pillar.pillarXp;
  const done = pillar.todayProgress >= 1;

  return (
    <View
      style={[styles.row, !first && styles.divided]}
      accessible
      accessibilityLabel={`${pillar.name}: ${pillar.note}. Nível ${level}, faltam ${missing} XP.`}
    >
      <View style={styles.ring}>
        <ArcGauge
          size={RING_SIZE}
          strokeWidth={5}
          progress={pillar.todayProgress}
          color={pillar.color}
          trackColor={colors.line}
        />
        <View style={styles.ringIcon}>
          <Glyph name={pillar.glyph} color={pillar.color} size={24} />
        </View>
      </View>
      <View style={styles.text}>
        <Text style={styles.name}>{pillar.name}</Text>
        <Text style={[styles.note, done && { color: pillar.color }]} numberOfLines={1}>
          {pillar.note}
        </Text>
      </View>
      <View style={styles.level}>
        <Text style={[styles.levelNumber, { color: pillar.color }]}>Nível {level}</Text>
        <Text style={styles.levelMissing}>{missing} XP p/ subir</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 80 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  ring: { width: RING_SIZE, height: RING_SIZE },
  ringIcon: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  text: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  note: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  level: { alignItems: "flex-end" },
  levelNumber: { fontFamily: fonts.extraBold, fontSize: 15 },
  levelMissing: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
});
