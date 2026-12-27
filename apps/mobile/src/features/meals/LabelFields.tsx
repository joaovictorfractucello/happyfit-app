import { StyleSheet, Text, TextInput, View } from "react-native";
import { useInk } from "../../ui/ink";
import { fonts } from "../../ui/theme";
import type { LabelValues } from "./meal-draft";

const MACROS = [
  { field: "proteinG", label: "Proteína" },
  { field: "carbsG", label: "Carbo" },
  { field: "fatG", label: "Gordura" },
] as const;

type LabelFieldsProps = { values: LabelValues; onChange: (values: LabelValues) => void };

export function LabelFields({ values, onChange }: LabelFieldsProps) {
  const ink = useInk();
  const inputProps = (field: keyof LabelValues, label: string) => ({
    value: values[field],
    onChangeText: (text: string) => onChange({ ...values, [field]: text }),
    accessibilityLabel: label,
    placeholder: "0",
    placeholderTextColor: ink.control,
    keyboardType: "decimal-pad" as const,
    maxLength: 7,
  });

  return (
    <View>
      <View style={styles.kcalRow}>
        <Text style={[styles.kcalLabel, { color: ink.text }]}>Calorias</Text>
        <TextInput
          {...inputProps("kcal", "Calorias")}
          style={[styles.kcalInput, { color: ink.text }]}
        />
        <Text style={[styles.kcalLabel, { color: ink.text }]}>kcal</Text>
      </View>
      <View style={styles.macros}>
        {MACROS.map(({ field, label }) => (
          <View key={field} style={styles.macro}>
            <Text style={[styles.macroLabel, { color: ink.textMuted }]}>{label} (g)</Text>
            <TextInput
              {...inputProps(field, `${label} em gramas`)}
              style={[styles.macroInput, { color: ink.text }]}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kcalRow: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 8 },
  kcalLabel: { fontFamily: fonts.semiBold, fontSize: 16 },
  kcalInput: {
    flex: 1,
    paddingVertical: 0,
    textAlign: "right",
    fontFamily: fonts.bold,
    fontSize: 24,
    fontVariant: ["tabular-nums"],
  },
  macros: { flexDirection: "row", gap: 16 },
  macro: { flex: 1 },
  macroLabel: { fontFamily: fonts.medium, fontSize: 15 },
  macroInput: {
    minHeight: 44,
    paddingHorizontal: 0,
    paddingVertical: 0,
    fontFamily: fonts.semiBold,
    fontSize: 18,
    fontVariant: ["tabular-nums"],
  },
});
