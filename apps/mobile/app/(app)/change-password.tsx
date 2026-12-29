import { PASSWORD_MAX_LENGTH } from "@happyfit/shared";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { FormError } from "../../src/features/auth/AuthHeader";
import { PasswordHints } from "../../src/features/auth/PasswordHints";
import { describeError, isNewPasswordRefused } from "../../src/features/auth/auth-api";
import { replaceRememberedPassword } from "../../src/features/auth/remembered-login";
import { newPasswordError } from "../../src/features/auth/validation";
import { FormHeader } from "../../src/features/profile/FormHeader";
import { useChangePassword } from "../../src/features/profile/profile-api";
import { Button } from "../../src/ui/Button";
import { Field } from "../../src/ui/Field";
import { Screen } from "../../src/ui/Screen";
import { spacing } from "../../src/ui/theme";

type Errors = { current?: string; next?: string; repeat?: string };

export default function ChangePasswordScreen() {
  const router = useRouter();
  const changePassword = useChangePassword();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function edit(setValue: (value: string) => void) {
    return (value: string) => {
      setValue(value);
      setErrors({});
    };
  }

  function save() {
    const input = { currentPassword: current, newPassword: next };
    const found: Errors = {};
    if (!current) found.current = "Digite a senha atual.";
    const nextError = newPasswordError(next);
    if (nextError) found.next = nextError;
    if (repeat !== next) found.repeat = "As senhas não são iguais.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    changePassword.mutate(input, {
      onSuccess: () => {
        void replaceRememberedPassword(next);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      },
      onError: (error) => {
        if (isNewPasswordRefused(error)) setErrors({ next: describeError(error) });
      },
    });
  }

  const showFormError = changePassword.isError && !isNewPasswordRefused(changePassword.error);

  if (changePassword.isSuccess) {
    return (
      <Screen>
        <FormHeader
          backLabel="Conta"
          title="Senha trocada"
          subtitle="Os outros aparelhos foram desconectados. Enviamos um aviso para o seu e-mail."
        />
        <Button label="Voltar para Conta" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <FormHeader
        backLabel="Conta"
        title="Trocar senha"
        subtitle="Os outros aparelhos serão desconectados."
      />
      <Field
        label="Senha atual"
        placeholder="A senha que você usa hoje"
        value={current}
        onChangeText={edit(setCurrent)}
        shakeOn={errors}
        error={errors.current}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        maxLength={PASSWORD_MAX_LENGTH}
      />
      <View style={styles.newPassword}>
        <Field
          label="Nova senha"
          placeholder="Crie uma senha"
          value={next}
          onChangeText={edit(setNext)}
          shakeOn={errors}
          error={errors.next}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          maxLength={PASSWORD_MAX_LENGTH}
        />
        <PasswordHints password={next} highlightMissing={Boolean(errors.next)} />
      </View>
      <Field
        label="Repita a nova senha"
        placeholder="Digite a nova senha de novo"
        value={repeat}
        onChangeText={edit(setRepeat)}
        shakeOn={errors}
        error={errors.repeat}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        maxLength={PASSWORD_MAX_LENGTH}
        returnKeyType="done"
        onSubmitEditing={save}
      />
      <FormError message={showFormError ? describeError(changePassword.error) : null} />
      <Button label="Trocar senha" onPress={save} loading={changePassword.isPending} />
    </Screen>
  );
}

const styles = StyleSheet.create({ newPassword: { gap: spacing.sm } });
