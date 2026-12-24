import { registerSchema } from "@happyfit/shared";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { FormError } from "./AuthHeader";
import { authApi, describeError } from "./auth-api";
import { pendingCredentials } from "./pending-credentials";
import { collectFieldErrors, type FieldErrors } from "./validation";
import { Button } from "../../ui/Button";
import { CheckRow } from "../../ui/CheckRow";
import { Field } from "../../ui/Field";
import { spacing } from "../../ui/theme";

export function SignUpForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age18, setAge18] = useState(false);
  const [terms, setTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const register = useMutation({
    mutationFn: authApi.register,
    onSuccess: (_result, variables) => {
      pendingCredentials.hold({ email: variables.email, password: variables.password });
      router.push({ pathname: "/check-email", params: { email: variables.email } });
    },
    onError: (error) => setFormError(describeError(error)),
  });

  function submit() {
    setFormError(null);
    const parsed = registerSchema.safeParse({ name, email, password, age18, terms });
    if (!parsed.success) {
      setFieldErrors(collectFieldErrors(parsed.error));
      return;
    }
    setFieldErrors({});
    register.mutate(parsed.data);
  }

  return (
    <View style={styles.form}>
      <Field
        label="Nome"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        maxLength={80}
        error={fieldErrors.name}
      />
      <Field
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        error={fieldErrors.email}
      />
      <Field
        label="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        maxLength={128}
        error={fieldErrors.password}
      />
      <CheckRow label="Tenho 18 anos ou mais" checked={age18} onToggle={() => setAge18(!age18)} />
      {fieldErrors.age18 ? <FormError message={fieldErrors.age18} /> : null}
      <CheckRow
        label="Li e aceito os termos de uso e a política de privacidade"
        checked={terms}
        onToggle={() => setTerms(!terms)}
      />
      {fieldErrors.terms ? <FormError message={fieldErrors.terms} /> : null}
      <FormError message={formError} />
      <Button label="Criar conta" onPress={submit} loading={register.isPending} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
});
