import { emailOnlySchema } from "@happyfit/shared";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import { spacing } from "../../ui/theme";
import { TextLink } from "../../ui/TextLink";
import { FormError } from "./AuthHeader";
import { authApi, describeError } from "./auth-api";
import { SheetHeader } from "../../ui/SheetHeader";
import { collectFieldErrors, type FieldErrors } from "./validation";

export function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const request = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: () => setSent(true),
    onError: (error) => setFormError(describeError(error)),
  });

  function submit() {
    setFormError(null);
    const parsed = emailOnlySchema.safeParse({ email });
    if (!parsed.success) {
      setFieldErrors(collectFieldErrors(parsed.error));
      return;
    }
    setFieldErrors({});
    request.mutate(parsed.data.email);
  }

  if (sent) {
    return (
      <View style={styles.form}>
        <SheetHeader
          title="Veja seu e-mail"
          subtitle="Se esse e-mail tiver conta, enviamos um link para criar uma nova senha. Ele vale por pouco tempo."
        />
        <Button label="Voltar para entrar" onPress={onBack} />
      </View>
    );
  }

  return (
    <View style={styles.form}>
      <SheetHeader title="Esqueci a senha" subtitle="Digite seu e-mail para receber um link." />
      <Field
        label="E-mail"
        icon="mail"
        placeholder="seu@email.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={submit}
        shakeOn={fieldErrors}
        error={fieldErrors.email}
      />
      <FormError message={formError} />
      <Button label="Enviar link" onPress={submit} loading={request.isPending} />
      <TextLink label="Voltar para entrar" onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
});
