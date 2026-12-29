import { loginSchema } from "@happyfit/shared";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { FormError } from "./AuthHeader";
import { authApi, describeError, isEmailNotVerified } from "./auth-api";
import { rememberSignIn } from "./last-sign-in";
import { readRememberedLogin, rememberLogin } from "./remembered-login";
import { useSession } from "./session";
import { pendingCredentials } from "./pending-credentials";
import { collectFieldErrors, type FieldErrors } from "./validation";
import { Button } from "../../ui/Button";
import { CheckRow } from "../../ui/CheckRow";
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
  const [keepSignedIn, setKeepSignedIn] = useState(true);

  useEffect(() => {
    void readRememberedLogin().then((remembered) => {
      if (!remembered) return;
      setEmail(remembered.email);
      setPassword(remembered.password);
    });
  }, []);

  const login = useMutation({
    mutationFn: authApi.login,
    onSuccess: async ({ token }, variables) => {
      await rememberSignIn("email");
      await signIn(token, keepSignedIn);
      await rememberLogin(variables, keepSignedIn);
    },
    onError: (error, variables) => {
      if (isEmailNotVerified(error)) {
        pendingCredentials.hold(variables, keepSignedIn);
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
      <View style={styles.options}>
        <View style={styles.remember}>
          <CheckRow
            label="Lembrar de mim"
            checked={keepSignedIn}
            onToggle={() => setKeepSignedIn((current) => !current)}
          />
        </View>
        <TextLink label="Esqueci minha senha" onPress={onForgotPassword} />
      </View>
      <FormError message={formError} />
      <Button label="Entrar" onPress={submit} loading={login.isPending} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  options: { flexDirection: "row", alignItems: "center", marginTop: -spacing.sm },
  remember: { flex: 1 },
});
