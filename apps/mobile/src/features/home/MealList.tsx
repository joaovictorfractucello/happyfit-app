import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../../ui/theme";
import type { Meal } from "../day/day-api";
import { formatClock, formatInteger } from "../day/format";
import { describeItems } from "../meals/meals-api";
import { Glyph } from "./HomeIcons";

type DeleteMeal = (mealId: string) => void;
type MealListProps = { meals: Meal[]; onDelete?: DeleteMeal };

export function MealList({ meals, onDelete }: MealListProps) {
  const totalKcal = meals.reduce((sum, meal) => sum + sumOf(meal, "kcal"), 0);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Glyph name="cutlery" color={colors.food} size={22} />
        <Text style={styles.title}>Refeições</Text>
        {meals.length > 0 ? (
          <Text style={styles.summary}>{formatInteger(totalKcal)} kcal</Text>
        ) : null}
      </View>

      {meals.length === 0 ? (
        <Text style={styles.empty}>Nenhum prato anotado neste dia.</Text>
      ) : (
        meals.map((meal, index) => (
          <MealRow key={meal.id} meal={meal} first={index === 0} onDelete={onDelete} />
        ))
      )}
    </View>
  );
}

type MealRowProps = { meal: Meal; first: boolean; onDelete?: DeleteMeal };

function MealRow({ meal, first, onDelete }: MealRowProps) {
  const names = describeItems(meal.items);

  function confirmDelete(deleteMeal: DeleteMeal) {
    Alert.alert("Apagar refeição?", names, [
      { text: "Cancelar", style: "cancel" },
      { text: "Apagar", style: "destructive", onPress: () => deleteMeal(meal.id) },
    ]);
  }

  return (
    <View style={[styles.row, !first && styles.divided]}>
      <View style={styles.text}>
        <Text style={styles.names} numberOfLines={2}>
          {names}
        </Text>
        <Text style={styles.meta}>
          {formatClock(meal.createdAt)} · {formatInteger(sumOf(meal, "kcal"))} kcal ·{" "}
          {Math.round(sumOf(meal, "proteinG"))} g proteína
        </Text>
      </View>
      {onDelete ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Apagar ${names}`}
          onPress={() => confirmDelete(onDelete)}
          hitSlop={8}
          style={({ pressed }) => [styles.trash, pressed && styles.pressed]}
        >
          <Glyph name="trash" color={colors.textMuted} size={18} />
        </Pressable>
      ) : null}
    </View>
  );
}

function sumOf(meal: Meal, key: "kcal" | "proteinG"): number {
  return meal.items.reduce((sum, item) => sum + item[key], 0);
}

const styles = StyleSheet.create({
  section: { gap: 4 },
  header: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 4 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 18, color: colors.text, letterSpacing: -0.3 },
  summary: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  empty: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted, paddingVertical: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  text: { flex: 1, gap: 2 },
  names: { fontFamily: fonts.semiBold, fontSize: 15, color: colors.text, lineHeight: 20 },
  meta: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  trash: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.5 },
});
