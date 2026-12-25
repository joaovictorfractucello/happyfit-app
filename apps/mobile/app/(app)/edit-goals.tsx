import { goalsSchema, type Goals } from "@happyfit/shared";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useAccount } from "../../src/features/auth/account";
import { FormError } from "../../src/features/auth/AuthHeader";
import { describeError } from "../../src/features/auth/auth-api";
import { FormHeader } from "../../src/features/profile/FormHeader";
import { useUpdateGoals } from "../../src/features/profile/profile-api";
import { Button } from "../../src/ui/Button";
import { Field } from "../../src/ui/Field";
import { Screen } from "../../src/ui/Screen";

const GOAL_FIELDS: { key: keyof Goals; label: string; range: string }[] = [
  { key: "kcal", label: "Calorias (kcal)", range: "De 800 a 6.000." },
  { key: "proteinG", label: "Proteína (g)", range: "De 0 a 500." },
  { key: "carbsG", label: "Carboidrato (g)", range: "De 0 a 1.000." },
  { key: "fatG", label: "Gordura (g)", range: "De 0 a 400." },
  { key: "waterMl", label: "Água (ml)", range: "De 500 a 10.000." },
];

export default function EditGoalsScreen() {
  const router = useRouter();
  const account = useAccount();
  const updateGoals = useUpdateGoals();
  const [texts, setTexts] = useState<Record<keyof Goals, string>>(() => {
    const goals = account.data?.goals;
    return {
      kcal: String(goals?.kcal ?? ""),
      proteinG: String(goals?.proteinG ?? ""),
      carbsG: String(goals?.carbsG ?? ""),
      fatG: String(goals?.fatG ?? ""),
      waterMl: String(goals?.waterMl ?? ""),
    };
  });
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  function save() {
    const numbers = Object.fromEntries(
      GOAL_FIELDS.map(({ key }) => [key, /^\d+$/.test(texts[key]) ? Number(texts[key]) : NaN]),
    );
    const parsed = goalsSchema.safeParse(numbers);
    if (!parsed.success) {
      const invalid = new Set(parsed.error.issues.map((issue) => issue.path[0]));
      setErrors(
        Object.fromEntries(
          GOAL_FIELDS.filter(({ key }) => invalid.has(key)).map(({ key, range }) => [key, range]),
        ),
      );
      return;
    }
    updateGoals.mutate(parsed.data, {
      onSuccess: () => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.back();
      },
    });
  }

  return (
    <Screen>
      <FormHeader
        title="Editar metas"
        subtitle="Dias que já têm registro continuam com a meta antiga."
      />
      {GOAL_FIELDS.map(({ key, label }) => (
        <Field
          key={key}
          label={label}
          value={texts[key]}
          onChangeText={(text) => {
            setTexts((current) => ({ ...current, [key]: text }));
            setErrors({});
          }}
          shakeOn={errors}
          error={errors[key]}
          keyboardType="number-pad"
          maxLength={5}
        />
      ))}
      <FormError message={updateGoals.isError ? describeError(updateGoals.error) : null} />
      <Button label="Salvar metas" onPress={save} loading={updateGoals.isPending} />
    </Screen>
  );
}
