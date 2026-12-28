import {
  bodyMeasureSchema,
  metricHistory,
  type BodyMeasure,
  type BodyMetric,
} from "@happyfit/shared";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { BottomSheet } from "../../ui/BottomSheet";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import { SheetHeader } from "../../ui/SheetHeader";
import { spacing } from "../../ui/theme";
import { FormError } from "../auth/AuthHeader";
import { describeError } from "../auth/auth-api";
import { formatDecimal, parseDecimal } from "../meals/meal-draft";
import { useSaveMeasure } from "./body-api";
import { BODY_METRICS, METRIC_KEYS } from "./metrics";

type MeasureFormProps = {
  date: string;
  title: string;
  measures: BodyMeasure[];
  onClose: () => void;
};

export function MeasureSheet({ open, ...form }: MeasureFormProps & { open: boolean }) {
  return (
    <BottomSheet open={open} onClose={form.onClose}>
      <MeasureForm key={String(open)} {...form} />
    </BottomSheet>
  );
}

type Errors = Partial<Record<BodyMetric, string>>;

function MeasureForm({ date, title, measures, onClose }: MeasureFormProps) {
  const saveMeasure = useSaveMeasure(date);
  const saved = measures.find((measure) => measure.date === date);
  const [texts, setTexts] = useState({
    weightKg: textOf(saved?.weightKg),
    waistCm: textOf(saved?.waistCm),
  });
  const [errors, setErrors] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);

  function save() {
    setAttempt((current) => current + 1);
    const input = { weightKg: numberOf(texts.weightKg), waistCm: numberOf(texts.waistCm) };
    const parsed = bodyMeasureSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(findErrors(input));
      return;
    }
    saveMeasure.mutate(parsed.data, {
      onSuccess: () => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onClose();
      },
    });
  }

  function placeholderOf(metric: BodyMetric) {
    const last = metricHistory(measures, metric).at(-1);
    return last ? `Última: ${formatDecimal(last.value)}` : "Opcional";
  }

  return (
    <View style={styles.form}>
      <SheetHeader title={title} subtitle="Preencha um ou os dois." />
      {METRIC_KEYS.map((metric) => (
        <Field
          key={metric}
          label={`${BODY_METRICS[metric].label} (${BODY_METRICS[metric].unit})`}
          placeholder={placeholderOf(metric)}
          value={texts[metric]}
          onChangeText={(text) => {
            setTexts((current) => ({ ...current, [metric]: text }));
            setErrors({});
          }}
          shakeOn={attempt}
          error={errors[metric]}
          keyboardType="decimal-pad"
          maxLength={5}
          returnKeyType="done"
          onSubmitEditing={save}
        />
      ))}
      <FormError message={saveMeasure.isError ? describeError(saveMeasure.error) : null} />
      <Button label="Salvar" onPress={save} loading={saveMeasure.isPending} />
    </View>
  );
}

const textOf = (value: number | null | undefined) => (value == null ? "" : formatDecimal(value));

const numberOf = (text: string) => (text.trim() === "" ? null : parseDecimal(text));

function findErrors(input: Record<BodyMetric, number | null>): Errors {
  if (METRIC_KEYS.every((metric) => input[metric] === null)) {
    return { weightKg: "Preencha o peso ou o abdômen." };
  }
  const errors: Errors = {};
  for (const metric of METRIC_KEYS) {
    const valid = bodyMeasureSchema.shape[metric].safeParse(input[metric]).success;
    if (!valid) errors[metric] = BODY_METRICS[metric].range;
  }
  return errors;
}

const styles = StyleSheet.create({ form: { gap: spacing.md } });
