import { Pressable, StyleSheet, Text, View } from "react-native";
import { useInk } from "../../ui/ink";
import { fonts } from "../../ui/theme";
import { formatInteger } from "../day/format";
import { describeItems, type FrequentMeal } from "./meals-api";

const VISIBLE_MEALS = 3;

type FrequentMealListProps = {
  meals: FrequentMeal[];
  onRepeat: (meal: FrequentMeal) => void;
};

export function FrequentMealList({ meals, onRepeat }: FrequentMealListProps) {
  const ink = useInk();
  return (
    <View>
      {meals.slice(0, VISIBLE_MEALS).map((meal) => (
        <Pressable
          key={meal.id}
          accessibilityRole="button"
          accessibilityHint="Abre para conferir antes de salvar"
          onPress={() => onRepeat(meal)}
          style={({ pressed }) => [
            styles.row,
            { borderBottomColor: ink.line },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.name, { color: ink.text }]} numberOfLines={1}>
            {describeItems(meal.items)}
          </Text>
          <Text style={[styles.kcal, { color: ink.textMuted }]}>
            {formatInteger(meal.items.reduce((total, item) => total + item.kcal, 0))} kcal
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  name: { flex: 1, fontFamily: fonts.semiBold, fontSize: 16 },
  kcal: { fontFamily: fonts.medium, fontSize: 15, fontVariant: ["tabular-nums"] },
  pressed: { opacity: 0.6 },
});
