import { MAX_MEAL_ITEMS } from "@happyfit/shared";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "../../ui/Button";
import { TextLink } from "../../ui/TextLink";
import { colors, fonts, spacing } from "../../ui/theme";
import { DayHeader } from "../day/DayHeader";
import { formatInteger } from "../day/format";
import { Glyph } from "../home/HomeIcons";
import { MealItemCard } from "./MealItemCard";
import { draftTotals, emptyDraftItem, type DraftItem } from "./meal-draft";

type MealReviewProps = {
  items: DraftItem[];
  estimated: boolean;
  problem: string | null;
  saving: boolean;
  onChange: (items: DraftItem[]) => void;
  onSave: () => void;
  onDiscard: () => void;
};

export function MealReview({
  items,
  estimated,
  problem,
  saving,
  onChange,
  onSave,
  onDiscard,
}: MealReviewProps) {
  const totals = draftTotals(items);
  const replaceItem = (next: DraftItem) =>
    onChange(items.map((item) => (item.key === next.key ? next : item)));
  const removeItem = (key: string) => onChange(items.filter((item) => item.key !== key));

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <DayHeader title={estimated ? "Confira o prato" : "Digite o prato"} />
        {estimated ? (
          <Text style={styles.notice}>
            É uma estimativa da IA. Se mudar os gramas, o resto acompanha.
          </Text>
        ) : null}
        {items.map((item, index) => (
          <MealItemCard
            key={item.key}
            item={item}
            position={index + 1}
            onChange={replaceItem}
            onRemove={items.length > 1 ? () => removeItem(item.key) : undefined}
          />
        ))}
        {items.length < MAX_MEAL_ITEMS ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => onChange([...items, emptyDraftItem()])}
            style={({ pressed }) => [styles.addItem, pressed && styles.pressed]}
          >
            <Glyph name="plus" color={colors.brand} size={16} />
            <Text style={styles.addItemLabel}>Adicionar item</Text>
          </Pressable>
        ) : null}
        <TextLink label="Descartar" onPress={onDiscard} />
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totals} accessible accessibilityLiveRegion="polite">
          <Text style={styles.totalKcal}>{formatInteger(totals.kcal)} kcal</Text>
          <Text style={styles.totalProtein}>{formatInteger(totals.proteinG)} g de proteína</Text>
        </View>
        {problem ? <Text style={styles.problem}>{problem}</Text> : null}
        <Button label="Salvar refeição" onPress={onSave} loading={saving} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg - 4,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: 12,
  },
  notice: {
    paddingHorizontal: 4,
    paddingBottom: 4,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  addItem: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 16,
    backgroundColor: `${colors.brand}1A`,
  },
  addItemLabel: { fontFamily: fonts.bold, fontSize: 15, color: colors.brand },
  pressed: { opacity: 0.6 },
  footer: {
    gap: 10,
    paddingHorizontal: spacing.lg - 4,
    paddingTop: 12,
    paddingBottom: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    backgroundColor: colors.background,
  },
  totals: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  totalKcal: {
    fontFamily: fonts.extraBold,
    fontSize: 22,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  totalProtein: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  problem: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
});
