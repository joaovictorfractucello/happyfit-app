import { emailOnlySchema } from "@happyfit/shared";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { AuthHeader, FormError } from "../../src/features/auth/AuthHeader";
import { authApi, describeError } from "../../src/features/auth/auth-api";
import { collectFieldErrors, type FieldErrors } from "../../src/features/auth/validation";
import { Button } from "../../src/ui/Button";
import { Field } from "../../src/ui/Field";
import { AuthScreen } from "../../src/features/auth/AuthScene";
import { TextLink } from "../../src/ui/TextLink";

export default function ForgotPasswordScreen() {
  const router = useRouter();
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
      <AuthScreen>
        <AuthHeader
          title="Veja seu e-mail"
          subtitle="Se esse e-mail tiver conta, enviamos um link para criar uma nova senha. Ele vale por pouco tempo."
        />
        <Button
          label="Voltar para entrar"
          onPress={() => router.dismissTo({ pathname: "/welcome", params: { sheet: "sign-in" } })}
        />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen>
      <AuthHeader title="Esqueci a senha" subtitle="Digite seu e-mail para receber um link." />
      <Field
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={submit}
        error={fieldErrors.email}
      />
      <FormError message={formError} />
      <Button label="Enviar link" onPress={submit} loading={request.isPending} />
      <TextLink label="Voltar" onPress={() => router.back()} />
    </AuthScreen>
  );
}
