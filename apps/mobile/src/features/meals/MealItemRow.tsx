import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../../ui/theme";
import { formatInteger } from "../day/format";
import { hasWeight, isValidDraftItem, nutrientsOf, type DraftItem } from "./meal-draft";

type MealItemRowProps = { item: DraftItem; onPress: () => void };

export function MealItemRow({ item, onPress }: MealItemRowProps) {
  const valid = isValidDraftItem(item);
  const detail = valid ? (hasWeight(item) ? `${item.grams} g` : null) : "Toque para corrigir";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Abre para ajustar"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <Text style={[styles.name, !valid && styles.invalid]} numberOfLines={1}>
          {item.name.trim() || "Sem nome"}
        </Text>
        {detail ? <Text style={[styles.detail, !valid && styles.invalid]}>{detail}</Text> : null}
      </View>
      <Text style={styles.kcal}>{formatInteger(nutrientsOf(item).kcal)} kcal</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  text: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  detail: { fontFamily: fonts.medium, fontSize: 15, color: colors.textMuted },
  kcal: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  invalid: { color: colors.danger },
  pressed: { opacity: 0.6 },
});
