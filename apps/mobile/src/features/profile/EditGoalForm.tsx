import { goalsSchema } from "@happyfit/shared";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import { SheetHeader } from "../../ui/SheetHeader";
import { spacing } from "../../ui/theme";
import { FormError } from "../auth/AuthHeader";
import { describeError } from "../auth/auth-api";
import type { GoalField } from "./goal-fields";
import { useUpdateGoals } from "./profile-api";

type EditGoalFormProps = { field: GoalField; value: number; onSaved: () => void };

export function EditGoalForm({ field, value, onSaved }: EditGoalFormProps) {
  const updateGoals = useUpdateGoals();
  const [text, setText] = useState(String(value));
  const [fieldError, setFieldError] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  function save() {
    setAttempt((current) => current + 1);
    const parsed = goalsSchema.shape[field.key].safeParse(
      /^\d+$/.test(text) ? Number(text) : undefined,
    );
    if (!parsed.success) {
      setFieldError(field.range);
      return;
    }
    updateGoals.mutate(
      { [field.key]: parsed.data },
      {
        onSuccess: () => {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          onSaved();
        },
      },
    );
  }

  return (
    <View style={styles.form}>
      <SheetHeader
        title={field.label}
        subtitle="Dias que já têm registro continuam com a meta antiga."
      />
      <Field
        label={`Meta por dia (${field.unit})`}
        value={text}
        onChangeText={(next) => {
          setText(next);
          setFieldError(undefined);
        }}
        shakeOn={attempt}
        error={fieldError}
        keyboardType="number-pad"
        maxLength={5}
        returnKeyType="done"
        onSubmitEditing={save}
      />
      <FormError message={updateGoals.isError ? describeError(updateGoals.error) : null} />
      <Button label="Salvar" onPress={save} loading={updateGoals.isPending} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
});
