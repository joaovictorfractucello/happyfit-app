import { MAX_MEAL_ITEMS, type MealSource } from "@happyfit/shared";
import { Image } from "expo-image";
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
import { Button } from "../../ui/Button";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { formatInteger } from "../day/format";
import { Glyph } from "../home/HomeIcons";
import { CaptureIcon } from "./CaptureIcon";
import { MealItemCard } from "./MealItemCard";
import { MealItemRow } from "./MealItemRow";
import { draftTotals, type DraftItem } from "./meal-draft";
import type { MealPhoto } from "./photo";
import { scrim } from "./scrim";

const NOTICES: Record<MealSource, string | null> = {
  photo: "Estimativa da IA · toque para ajustar",
  text: "Estimativa da IA · toque para ajustar",
  repeat: "Igual à última vez · toque para ajustar",
  manual: null,
};

type MealReviewProps = {
  photo: MealPhoto | null;
  pastDayLabel?: string;
  items: DraftItem[];
  source: MealSource;
  problem: string | null;
  saving: boolean;
  onChange: (items: DraftItem[]) => void;
  onAdd: () => void;
  onSave: () => void;
  onDiscard: () => void;
};

export function MealReview({
  photo,
  pastDayLabel,
  items,
  source,
  problem,
  saving,
  onChange,
  onAdd,
  onSave,
  onDiscard,
}: MealReviewProps) {
  const notice = NOTICES[source];
  const totals = draftTotals(items);
  const [openKey, setOpenKey] = useState<string | null>(null);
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
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Descartar"
            onPress={onDiscard}
            style={({ pressed }) => [styles.close, pressed && styles.pressed]}
          >
            <CaptureIcon name="close" size={22} color={colors.text} />
          </Pressable>
          <View style={styles.titles}>
            <Text style={styles.title} accessibilityRole="header">
              Confira o prato
            </Text>
            {pastDayLabel ? <Text style={styles.pastDay}>{pastDayLabel}</Text> : null}
          </View>
          <View style={styles.headerBalance} />
        </View>

        {photo ? (
          <View style={styles.photo}>
            <Image
              source={photo.uri}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              accessibilityLabel="Foto do prato"
            />
            <View style={[styles.photoCaption, scrim]}>
              <TotalKcal value={totals.kcal} />
            </View>
          </View>
        ) : (
          <View style={styles.total}>
            <TotalKcal value={totals.kcal} />
          </View>
        )}

        <View style={styles.macros} accessible>
          <Macro grams={totals.proteinG} name="proteína" />
          <Macro grams={totals.carbsG} name="carbo" />
          <Macro grams={totals.fatG} name="gordura" />
        </View>

        <View>
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          {items.map((item) =>
            item.key === openKey ? (
              <MealItemCard
                key={item.key}
                item={item}
                onChange={replaceItem}
                onRemove={items.length > 1 ? () => removeItem(item.key) : undefined}
              />
            ) : (
              <MealItemRow key={item.key} item={item} onPress={() => setOpenKey(item.key)} />
            ),
          )}
          {items.length < MAX_MEAL_ITEMS ? (
            <Pressable
              accessibilityRole="button"
              onPress={onAdd}
              style={({ pressed }) => [styles.addItem, pressed && styles.pressed]}
            >
              <Glyph name="plus" color={colors.brand} size={20} />
              <Text style={styles.addItemLabel}>Adicionar item</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {problem ? (
          <Text style={styles.problem} accessibilityLiveRegion="polite">
            {problem}
          </Text>
        ) : null}
        <Button label="Salvar refeição" onPress={onSave} loading={saving} />
      </View>
    </KeyboardAvoidingView>
  );
}

function TotalKcal({ value }: { value: number }) {
  return (
    <Text style={styles.totalKcal} accessibilityLiveRegion="polite">
      {formatInteger(value)} <Text style={styles.totalUnit}>kcal</Text>
    </Text>
  );
}

function Macro({ grams, name }: { grams: number; name: string }) {
  return (
    <Text style={styles.macroName}>
      <Text style={styles.macroGrams}>{formatInteger(grams)} g</Text> {name}
    </Text>
  );
}

const CLOSE_SIZE = 48;

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg - 4,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: 14,
  },
  header: { flexDirection: "row", alignItems: "center" },
  close: {
    width: CLOSE_SIZE,
    height: CLOSE_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  titles: { flex: 1, alignItems: "center" },
  headerBalance: { width: CLOSE_SIZE },
  title: { fontFamily: fonts.extraBold, fontSize: 22, color: colors.text, letterSpacing: -0.5 },
  pastDay: { fontFamily: fonts.medium, fontSize: 15, color: colors.textMuted },
  photo: {
    height: 210,
    overflow: "hidden",
    justifyContent: "flex-end",
    borderRadius: 24,
    backgroundColor: colors.surface,
  },
  photoCaption: { paddingHorizontal: 18, paddingTop: 44, paddingBottom: 8 },
  total: { paddingHorizontal: 4 },
  totalKcal: {
    fontFamily: fonts.extraBold,
    fontSize: 48,
    letterSpacing: -1.5,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  totalUnit: { fontSize: 20, letterSpacing: 0 },
  macros: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    columnGap: 12,
    paddingHorizontal: 4,
  },
  macroName: { fontFamily: fonts.medium, fontSize: 16, color: colors.textMuted },
  macroGrams: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  notice: {
    paddingHorizontal: 4,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.textMuted,
  },
  addItem: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 4,
  },
  addItemLabel: { fontFamily: fonts.bold, fontSize: 17, color: colors.brand },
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
  problem: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    textAlign: "center",
    color: colors.danger,
  },
});
