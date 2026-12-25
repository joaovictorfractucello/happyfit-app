import { loginSchema } from "@happyfit/shared";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { FormError } from "./AuthHeader";
import { authApi, describeError, isEmailNotVerified } from "./auth-api";
import { rememberSignIn } from "./last-sign-in";
import { useSession } from "./session";
import { pendingCredentials } from "./pending-credentials";
import { collectFieldErrors, type FieldErrors } from "./validation";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import { spacing } from "../../ui/theme";
import { TextLink } from "../../ui/TextLink";

type SignInFormProps = {
  onForgotPassword: () => void;
  onEmailNotVerified: (email: string) => void;
};

export function SignInForm({ onForgotPassword, onEmailNotVerified }: SignInFormProps) {
  const { signIn } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const login = useMutation({
    mutationFn: authApi.login,
    onSuccess: async ({ token }) => {
      await rememberSignIn("email");
      await signIn(token);
    },
    onError: (error, variables) => {
      if (isEmailNotVerified(error)) {
        pendingCredentials.hold(variables);
        onEmailNotVerified(variables.email);
        return;
      }
      setFormError(describeError(error));
    },
  });

  function submit() {
    setFormError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(collectFieldErrors(parsed.error));
      return;
    }
    setFieldErrors({});
    login.mutate(parsed.data);
  }

  return (
    <View style={styles.form}>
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
        placeholder="Sua senha"
        icon="lock"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
        shakeOn={fieldErrors}
        error={fieldErrors.password ? "Digite sua senha." : undefined}
      />
      <View style={styles.forgot}>
        <TextLink label="Esqueci minha senha" onPress={onForgotPassword} />
      </View>
      <FormError message={formError} />
      <Button label="Entrar" onPress={submit} loading={login.isPending} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  forgot: { alignSelf: "flex-end", marginTop: -spacing.sm },
});
