import { MAX_MEAL_ITEMS } from "@happyfit/shared";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { describeError } from "../../../src/features/auth/auth-api";
import { DayHeader } from "../../../src/features/day/DayHeader";
import { formatInteger } from "../../../src/features/day/format";
import { useSelectedDay } from "../../../src/features/day/selected-day";
import { Glyph } from "../../../src/features/home/HomeIcons";
import { CaptureOptions } from "../../../src/features/meals/CaptureOptions";
import { MealItemCard } from "../../../src/features/meals/MealItemCard";
import {
  checkDraft,
  draftTotals,
  emptyDraftItem,
  type DraftItem,
} from "../../../src/features/meals/meal-draft";
import { useCreateMeal } from "../../../src/features/meals/meals-api";
import { Button } from "../../../src/ui/Button";
import { SnowBackdrop } from "../../../src/ui/SnowBackdrop";
import { colors, fonts, spacing } from "../../../src/ui/theme";

export default function RegisterScreen() {
  const router = useRouter();
  const { date, markMealSaved } = useSelectedDay();
  const createMeal = useCreateMeal(date);
  const [items, setItems] = useState<DraftItem[]>(() => [emptyDraftItem()]);
  const [problem, setProblem] = useState<string | null>(null);
  const totals = draftTotals(items);

  function updateItem(next: DraftItem) {
    setProblem(null);
    setItems((current) => current.map((item) => (item.key === next.key ? next : item)));
  }

  function removeItem(key: string) {
    setItems((current) => current.filter((item) => item.key !== key));
  }

  function save() {
    const check = checkDraft(items);
    if (!check.ok) {
      setProblem(check.message);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    createMeal.mutate(check.items, {
      onSuccess: () => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setItems([emptyDraftItem()]);
        markMealSaved();
        router.navigate("/");
      },
      onError: (error) => setProblem(describeError(error)),
    });
  }

  return (
    <View style={styles.root}>
      <SnowBackdrop />
      <SafeAreaView edges={["top"]} style={styles.root}>
        <KeyboardAvoidingView
          style={styles.root}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <DayHeader title="Registrar" />
            <CaptureOptions />

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Digite o prato</Text>
              {items.map((item, index) => (
                <MealItemCard
                  key={item.key}
                  item={item}
                  position={index + 1}
                  onChange={updateItem}
                  onRemove={items.length > 1 ? () => removeItem(item.key) : undefined}
                />
              ))}
              {items.length < MAX_MEAL_ITEMS ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setItems((current) => [...current, emptyDraftItem()])}
                  style={({ pressed }) => [styles.addItem, pressed && styles.pressed]}
                >
                  <Glyph name="plus" color={colors.brand} size={16} />
                  <Text style={styles.addItemLabel}>Adicionar item</Text>
                </Pressable>
              ) : null}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <View style={styles.totals} accessible accessibilityLiveRegion="polite">
              <Text style={styles.totalKcal}>{formatInteger(totals.kcal)} kcal</Text>
              <Text style={styles.totalProtein}>
                {formatInteger(totals.proteinG)} g de proteína
              </Text>
            </View>
            {problem ? <Text style={styles.problem}>{problem}</Text> : null}
            <Button label="Salvar refeição" onPress={save} loading={createMeal.isPending} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg - 4,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: 24,
  },
  section: { gap: 12 },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.text,
    letterSpacing: -0.3,
    paddingHorizontal: 4,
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
