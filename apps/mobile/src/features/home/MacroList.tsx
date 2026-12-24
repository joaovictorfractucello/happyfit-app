import { PROTEIN_GOAL_SHARE } from "@happyfit/shared";
import { StyleSheet, Text, View } from "react-native";
import { Meter } from "../../ui/Meter";
import { colors, fonts } from "../../ui/theme";
import type { Day } from "../day/day-api";
import { Glyph, type GlyphName } from "./HomeIcons";

export function MacroList({ day }: { day: Day }) {
  return (
    <View style={styles.list}>
      <Macro
        label="Proteína"
        glyph="meat"
        color={colors.protein}
        value={day.totals.proteinG}
        goal={day.goals.proteinG}
        mark={PROTEIN_GOAL_SHARE}
      />
      <Macro
        label="Carboidrato"
        glyph="bread"
        color={colors.carbs}
        value={day.totals.carbsG}
        goal={day.goals.carbsG}
      />
      <Macro
        label="Gordura"
        glyph="drop"
        color={colors.fat}
        value={day.totals.fatG}
        goal={day.goals.fatG}
      />
    </View>
  );
}

type MacroProps = {
  label: string;
  glyph: GlyphName;
  color: string;
  value: number;
  goal: number;
  mark?: number;
};

function Macro({ label, glyph, color, value, goal, mark }: MacroProps) {
  return (
    <View
      style={styles.macro}
      accessible
      accessibilityLabel={`${label}: ${Math.round(value)} de ${goal} gramas`}
    >
      <View style={styles.head}>
        <Glyph name={glyph} color={color} size={16} />
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.amount}>
          <Text style={styles.value}>{Math.round(value)}</Text> de {goal} g
        </Text>
      </View>
      <Meter progress={goal > 0 ? value / goal : 0} color={color} height={8} mark={mark} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 16 },
  macro: { gap: 8 },
  head: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { flex: 1, fontFamily: fonts.semiBold, fontSize: 14, color: colors.text },
  amount: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  value: { fontFamily: fonts.extraBold, color: colors.text },
});
