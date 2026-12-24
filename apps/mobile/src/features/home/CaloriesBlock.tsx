import { KCAL_TOLERANCE } from "@happyfit/shared";
import { StyleSheet, Text, View } from "react-native";
import { Meter } from "../../ui/Meter";
import { colors, fonts } from "../../ui/theme";
import { formatInteger } from "../day/format";
import { Glyph } from "./HomeIcons";
import { useCountUp } from "./useCountUp";

const BAR_SCALE = 1.2;

export function CaloriesBlock({ kcal, goal }: { kcal: number; goal: number }) {
  const shown = useCountUp(Math.round(kcal));
  const left = Math.round(goal - kcal);
  const onTarget = kcal > 0 && Math.abs(goal - kcal) <= goal * KCAL_TOLERANCE;

  return (
    <View
      style={styles.block}
      accessible
      accessibilityLabel={`${formatInteger(kcal)} de ${formatInteger(goal)} quilocalorias`}
    >
      <View style={styles.head}>
        <Glyph name="flame" color={colors.food} size={26} />
        <Text style={styles.big}>{formatInteger(shown)}</Text>
        <Text style={styles.goal}>de {formatInteger(goal)} kcal</Text>
      </View>
      <Meter
        progress={kcal / (goal * BAR_SCALE)}
        color={colors.food}
        height={14}
        zone={[(1 - KCAL_TOLERANCE) / BAR_SCALE, (1 + KCAL_TOLERANCE) / BAR_SCALE]}
        mark={1 / BAR_SCALE}
      />
      <Text style={[styles.status, onTarget && styles.onTarget]}>
        {onTarget
          ? "Na meta de hoje"
          : left >= 0
            ? `Faltam ${formatInteger(left)} kcal`
            : `Passou ${formatInteger(-left)} kcal`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 10 },
  head: { flexDirection: "row", alignItems: "center", gap: 8 },
  big: {
    fontFamily: fonts.extraBold,
    fontSize: 44,
    lineHeight: 50,
    color: colors.text,
    letterSpacing: -1.5,
    fontVariant: ["tabular-nums"],
  },
  goal: { fontFamily: fonts.medium, fontSize: 15, color: colors.textMuted, marginTop: 10 },
  status: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  onTarget: { color: colors.food, fontFamily: fonts.semiBold },
});
