import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors, fonts, radius } from "../../ui/theme";
import { formatInteger } from "../day/format";
import { Glyph } from "../home/HomeIcons";
import { formatDecimal, hasWeight, nutrientsOf, parseDecimal, type DraftItem } from "./meal-draft";

const GRAMS_STEP = 10;

type MealItemCardProps = {
  item: DraftItem;
  onChange: (item: DraftItem) => void;
  onRemove?: () => void;
};

export function MealItemCard({ item, onChange, onRemove }: MealItemCardProps) {
  const grams = parseDecimal(item.grams);
  const changeGrams = (nextGrams: string) => onChange({ ...item, grams: nextGrams });

  function stepGrams(step: number) {
    const current = Number.isFinite(grams) ? grams : 0;
    changeGrams(formatDecimal(Math.round((current + step) * 10) / 10));
  }

  return (
    <View style={styles.item}>
      <View style={styles.nameRow}>
        <TextInput
          value={item.name}
          onChangeText={(name) => onChange({ ...item, name })}
          placeholder="Ex.: Arroz branco"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Nome do alimento"
          autoCapitalize="sentences"
          maxLength={80}
          style={styles.name}
        />
        <Text style={styles.kcal}>{formatInteger(nutrientsOf(item).kcal)} kcal</Text>
        {onRemove ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remover ${item.name || "alimento"}`}
            onPress={onRemove}
            hitSlop={4}
            style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
          >
            <Glyph name="trash" color={colors.textMuted} size={24} />
          </Pressable>
        ) : null}
      </View>

      {hasWeight(item) ? (
        <View style={styles.stepper}>
          <StepButton
            label={`Menos ${GRAMS_STEP} gramas`}
            sign="−"
            disabled={!(grams > GRAMS_STEP)}
            onPress={() => stepGrams(-GRAMS_STEP)}
          />
          <View style={styles.grams}>
            <TextInput
              value={item.grams}
              onChangeText={changeGrams}
              placeholder="0"
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="Gramas"
              keyboardType="decimal-pad"
              maxLength={7}
              style={[styles.gramsInput, !Number.isFinite(grams) && styles.gramsInvalid]}
            />
            <Text style={styles.unit}>g</Text>
          </View>
          <StepButton
            label={`Mais ${GRAMS_STEP} gramas`}
            sign="+"
            onPress={() => stepGrams(GRAMS_STEP)}
          />
        </View>
      ) : null}
    </View>
  );
}

type StepButtonProps = { label: string; sign: string; disabled?: boolean; onPress: () => void };

function StepButton({ label, sign, disabled, onPress }: StepButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [
        styles.step,
        disabled && styles.stepDisabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.stepSign}>{sign}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    gap: 10,
    paddingHorizontal: 4,
    paddingTop: 8,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  name: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 0,
    paddingVertical: 0,
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.text,
  },
  kcal: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  remove: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  stepper: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  step: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.raise,
  },
  stepDisabled: { opacity: 0.4 },
  stepSign: { fontFamily: fonts.bold, fontSize: 28, color: colors.text },
  grams: { flexDirection: "row", alignItems: "baseline", gap: 4 },
  gramsInput: {
    minWidth: 72,
    padding: 0,
    textAlign: "center",
    fontFamily: fonts.extraBold,
    fontSize: 32,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  gramsInvalid: { color: colors.danger },
  unit: { fontFamily: fonts.semiBold, fontSize: 18, color: colors.textMuted },
  pressed: { opacity: 0.5 },
});
