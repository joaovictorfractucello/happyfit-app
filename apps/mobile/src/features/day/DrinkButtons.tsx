import { StyleSheet, Text, View } from "react-native";
import { StepPressable } from "../../ui/StepPressable";
import { colors, fonts, spacing } from "../../ui/theme";
import { Glyph } from "../home/HomeIcons";
import type { Day, DayChanges } from "./day-api";
import { useRoutineActions } from "./useRoutineActions";

const DRINK_STEP = "#4F8BAC";
const UNDO_STEP = "#0A141D";

type DrinkButtonsProps = {
  day: Day;
  onChange: (changes: DayChanges) => void;
  onDrink: () => void;
};

export function DrinkButtons({ day, onChange, onDrink }: DrinkButtonsProps) {
  const { addWater } = useRoutineActions(day, onChange);
  const empty = day.waterMl === 0;

  function drink(milliliters: number) {
    addWater(milliliters);
    onDrink();
  }

  return (
    <View style={styles.row}>
      <StepPressable
        accessibilityRole="button"
        accessibilityLabel="Tirar 250 mililitros"
        accessibilityState={{ disabled: empty }}
        disabled={empty}
        onPress={() => drink(-250)}
        stepColor={UNDO_STEP}
        style={empty && styles.disabled}
        faceStyle={styles.undo}
      >
        <Glyph name="minus" color={colors.text} size={24} />
      </StepPressable>
      {[250, 500].map((milliliters) => (
        <StepPressable
          key={milliliters}
          accessibilityRole="button"
          accessibilityLabel={`Somar ${milliliters} mililitros`}
          onPress={() => drink(milliliters)}
          stepColor={DRINK_STEP}
          style={styles.drink}
          faceStyle={styles.drinkFace}
        >
          <Text style={styles.drinkLabel}>+{milliliters} ml</Text>
        </StepPressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm },
  undo: { width: 64, height: 60, backgroundColor: colors.raise },
  drink: { flex: 1 },
  drinkFace: { height: 60, backgroundColor: colors.brand },
  drinkLabel: { fontFamily: fonts.extraBold, fontSize: 20, color: colors.onBrand },
  disabled: { opacity: 0.4 },
});
