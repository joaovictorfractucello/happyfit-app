import { updateNameSchema } from "@happyfit/shared";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useAccount } from "../../src/features/auth/account";
import { FormError } from "../../src/features/auth/AuthHeader";
import { describeError } from "../../src/features/auth/auth-api";
import { FormHeader } from "../../src/features/profile/FormHeader";
import { useUpdateName } from "../../src/features/profile/profile-api";
import { Button } from "../../src/ui/Button";
import { Field } from "../../src/ui/Field";
import { Screen } from "../../src/ui/Screen";

export default function EditNameScreen() {
  const router = useRouter();
  const account = useAccount();
  const updateName = useUpdateName();
  const [name, setName] = useState(account.data?.name ?? "");
  const [fieldError, setFieldError] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  function save() {
    setAttempt((current) => current + 1);
    const parsed = updateNameSchema.safeParse({ name });
    if (!parsed.success) {
      setFieldError("Digite seu nome (de 2 a 80 letras).");
      return;
    }
    updateName.mutate(parsed.data.name, {
      onSuccess: () => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.back();
      },
    });
  }

  return (
    <Screen>
      <FormHeader backLabel="Conta" title="Seu nome" />
      <Field
        label="Nome"
        placeholder="Como quer ser chamado"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setFieldError(undefined);
        }}
        shakeOn={attempt}
        error={fieldError}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        maxLength={80}
        returnKeyType="done"
        onSubmitEditing={save}
      />
      <FormError message={updateName.isError ? describeError(updateName.error) : null} />
      <Button label="Salvar" onPress={save} loading={updateName.isPending} />
    </Screen>
  );
}
