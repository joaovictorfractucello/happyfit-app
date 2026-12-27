import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "../../ui/Button";
import { useInk } from "../../ui/ink";
import { fonts } from "../../ui/theme";
import { FormError } from "../auth/AuthHeader";
import { formatInteger } from "../day/format";
import { useAnalysisQuota } from "./analysis-api";
import { DescriptionInput } from "./DescriptionInput";
import { FrequentMealList } from "./FrequentMealList";
import { LabelFields } from "./LabelFields";
import { parseDecimal, type LabelValues } from "./meal-draft";
import type { FrequentMeal } from "./meals-api";
import type { EntryMode } from "./useMealCapture";

type DescribeFormProps = {
  adding: boolean;
  description: string;
  label: LabelValues;
  entryMode: EntryMode;
  problem: string | null;
  busy: boolean;
  frequentMeals: FrequentMeal[];
  onDescribe: (text: string) => void;
  onChangeLabel: (label: LabelValues) => void;
  onChangeMode: (mode: EntryMode) => void;
  onAnalyze: () => void;
  onSaveLabel: () => void;
  onRepeat: (meal: FrequentMeal) => void;
};

export function DescribeForm({
  adding,
  description,
  label,
  entryMode,
  problem,
  busy,
  frequentMeals,
  onDescribe,
  onChangeLabel,
  onChangeMode,
  onAnalyze,
  onSaveLabel,
  onRepeat,
}: DescribeFormProps) {
  const ink = useInk();
  const { data: quota } = useAnalysisQuota();
  const locked = quota?.remaining === 0;
  const canRepeat = !adding && frequentMeals.length > 0;
  const withoutAi = canRepeat ? "repeat" : "label";
  const mode = locked && entryMode === "ai" ? withoutAi : entryMode;
  const described = description.trim() !== "";
  const kcal = parseDecimal(label.kcal);
  const question = adding ? "O que faltou?" : "O que você comeu?";

  return (
    <View style={styles.form}>
      <Text accessibilityRole="header" style={[styles.title, { color: ink.text }]}>
        {mode === "repeat" ? "Repetir um prato" : question}
      </Text>
      {mode === "repeat" ? (
        <FrequentMealList meals={frequentMeals} onRepeat={onRepeat} />
      ) : (
        <DescriptionInput
          label={question}
          placeholder={adding ? "Ex.: 1 banana" : "Ex.: 2 ovos e 1 pão francês"}
          value={description}
          onChangeText={onDescribe}
        />
      )}
      {locked ? (
        <Text style={[styles.notice, { color: ink.textMuted }]}>A IA volta à meia-noite</Text>
      ) : null}
      {mode === "label" ? <LabelFields values={label} onChange={onChangeLabel} /> : null}
      <FormError message={problem} />
      {mode === "ai" ? (
        <Button
          label={adding ? "Adicionar" : "Calcular calorias"}
          disabled={!described}
          loading={busy}
          onPress={onAnalyze}
        />
      ) : null}
      {mode === "label" ? (
        <Button
          label={describeLabelAction(adding, kcal)}
          disabled={!described || !(kcal > 0)}
          loading={busy}
          onPress={onSaveLabel}
        />
      ) : null}
      <View style={styles.links}>
        {mode !== "ai" && !locked ? (
          <SheetLink
            label={mode === "label" ? "Deixar a IA calcular" : "Escrever o prato"}
            disabled={busy}
            onPress={() => onChangeMode("ai")}
          />
        ) : null}
        {canRepeat && (mode === "ai" ? !described : mode === "label" && locked) ? (
          <SheetLink
            label="Repetir um prato"
            disabled={busy}
            onPress={() => onChangeMode("repeat")}
          />
        ) : null}
        {mode === "ai" || (mode === "repeat" && locked) ? (
          <SheetLink label="Tenho o rótulo" disabled={busy} onPress={() => onChangeMode("label")} />
        ) : null}
      </View>
    </View>
  );
}

type SheetLinkProps = { label: string; disabled: boolean; onPress: () => void };

function SheetLink({ label, disabled, onPress }: SheetLinkProps) {
  const ink = useInk();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.link, (pressed || disabled) && styles.faded]}
    >
      <Text style={[styles.linkLabel, { color: ink.accent }]}>{label}</Text>
    </Pressable>
  );
}

function describeLabelAction(adding: boolean, kcal: number) {
  const verb = adding ? "Adicionar" : "Salvar";
  return kcal > 0 ? `${verb} · ${formatInteger(kcal)} kcal` : verb;
}

const styles = StyleSheet.create({
  form: { gap: 12 },
  title: { fontFamily: fonts.bold, fontSize: 20, letterSpacing: -0.3, textAlign: "center" },
  notice: { fontFamily: fonts.medium, fontSize: 15, textAlign: "center" },
  links: { flexDirection: "row", justifyContent: "space-evenly", marginTop: -4 },
  link: { minHeight: 48, justifyContent: "center", paddingHorizontal: 8 },
  linkLabel: { fontFamily: fonts.semiBold, fontSize: 15 },
  faded: { opacity: 0.5 },
});
