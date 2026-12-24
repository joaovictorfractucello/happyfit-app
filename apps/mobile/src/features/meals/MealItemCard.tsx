import { useRef } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors, fonts } from "../../ui/theme";
import { Glyph } from "../home/HomeIcons";
import { parseDecimal, rescaleToGrams, type DraftItem } from "./meal-draft";

type MealItemCardProps = {
  item: DraftItem;
  position: number;
  onChange: (item: DraftItem) => void;
  onRemove?: () => void;
};

export function MealItemCard({ item, position, onChange, onRemove }: MealItemCardProps) {
  const itemOnFocus = useRef(item);
  const set = (field: keyof DraftItem) => (text: string) => onChange({ ...item, [field]: text });

  return (
    <View style={styles.card}>
      <View style={styles.nameRow}>
        <Text style={styles.position}>{position}</Text>
        <TextInput
          value={item.name}
          onChangeText={set("name")}
          placeholder="Ex.: Arroz branco"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={`Nome do item ${position}`}
          autoCapitalize="sentences"
          maxLength={80}
          style={styles.name}
        />
        {onRemove ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remover item ${position}`}
            onPress={onRemove}
            hitSlop={8}
            style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
          >
            <Glyph name="trash" color={colors.textMuted} size={18} />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.grid}>
        <NumberField
          label="Gramas"
          value={item.grams}
          onChangeText={(grams) => {
            const base = itemOnFocus.current;
            onChange(rescaleToGrams({ ...base, grams }, parseDecimal(base.grams)));
          }}
          onFocus={() => {
            itemOnFocus.current = item;
          }}
        />
        <NumberField label="kcal" value={item.kcal} onChangeText={set("kcal")} />
        <NumberField label="Proteína" value={item.proteinG} onChangeText={set("proteinG")} />
      </View>
      <View style={styles.grid}>
        <NumberField label="Carbo" value={item.carbsG} onChangeText={set("carbsG")} />
        <NumberField label="Gordura" value={item.fatG} onChangeText={set("fatG")} />
        <View style={styles.cell} />
      </View>
    </View>
  );
}

type NumberFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onFocus?: () => void;
};

function NumberField({ label, value, onChangeText, onFocus }: NumberFieldProps) {
  const invalid = !Number.isFinite(parseDecimal(value));
  return (
    <View style={styles.cell}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={onFocus}
        placeholder="0"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={label}
        keyboardType="decimal-pad"
        maxLength={7}
        style={[styles.number, invalid && styles.invalid]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 16,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  position: {
    width: 24,
    height: 24,
    borderRadius: 12,
    overflow: "hidden",
    textAlign: "center",
    lineHeight: 24,
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.onBrand,
    backgroundColor: colors.food,
  },
  name: {
    flex: 1,
    minHeight: 44,
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.text,
    paddingVertical: 0,
  },
  remove: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  grid: { flexDirection: "row", gap: 8 },
  cell: { flex: 1, gap: 4 },
  label: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.textMuted },
  number: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  invalid: { borderColor: colors.danger },
  pressed: { opacity: 0.5 },
});
