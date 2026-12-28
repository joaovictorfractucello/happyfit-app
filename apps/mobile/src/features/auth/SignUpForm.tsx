import { registerSchema } from "@happyfit/shared";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { FormError } from "./AuthHeader";
import { authApi, describeError } from "./auth-api";
import { pendingCredentials } from "./pending-credentials";
import { collectFieldErrors, type FieldErrors } from "./validation";
import { LegalLinks } from "../legal/LegalLinks";
import { Button } from "../../ui/Button";
import { CheckRow } from "../../ui/CheckRow";
import { Field } from "../../ui/Field";
import { spacing } from "../../ui/theme";

export function SignUpForm({ onRegistered }: { onRegistered: (email: string) => void }) {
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
      onRegistered(variables.email);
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
        placeholder="Como quer ser chamado"
        icon="user"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        maxLength={80}
        shakeOn={fieldErrors}
        error={fieldErrors.name}
      />
      <Field
        label="E-mail"
        placeholder="seu@email.com"
        icon="mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        shakeOn={fieldErrors}
        error={fieldErrors.email}
      />
      <Field
        label="Senha"
        placeholder="Pelo menos 8 caracteres"
        icon="lock"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        maxLength={128}
        shakeOn={fieldErrors}
        error={fieldErrors.password}
      />
      <View>
        <CheckRow
          label="Tenho 18 anos ou mais"
          checked={age18}
          onToggle={() => setAge18(!age18)}
          error={fieldErrors.age18}
          shakeOn={fieldErrors}
        />
        {fieldErrors.age18 ? <FormError message={fieldErrors.age18} /> : null}
        <CheckRow
          label="Li e aceito os termos de uso e a política de privacidade"
          checked={terms}
          onToggle={() => setTerms(!terms)}
          error={fieldErrors.terms}
          shakeOn={fieldErrors}
        />
        {fieldErrors.terms ? <FormError message={fieldErrors.terms} /> : null}
        <LegalLinks />
      </View>
      <FormError message={formError} />
      <Button label="Criar conta" onPress={submit} loading={register.isPending} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
});
