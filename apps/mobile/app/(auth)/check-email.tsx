import { useMutation } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AppState, Text } from "react-native";
import { AuthHeader, FormError } from "../../src/features/auth/AuthHeader";
import { authApi, describeError, isEmailNotVerified } from "../../src/features/auth/auth-api";
import { pendingCredentials } from "../../src/features/auth/pending-credentials";
import { useSession } from "../../src/features/auth/session";
import { Button } from "../../src/ui/Button";
import { AuthScreen } from "../../src/features/auth/AuthScene";
import { rememberSignIn } from "../../src/features/auth/last-sign-in";
import { TextLink } from "../../src/ui/TextLink";
import { colors, fonts } from "../../src/ui/theme";

export default function CheckEmailScreen() {
  const router = useRouter();
  const { signIn } = useSession();
  const { email } = useLocalSearchParams<{ email: string }>();
  const [resent, setResent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notConfirmedYet, setNotConfirmedYet] = useState(false);
  const attempting = useRef(false);

  const resend = useMutation({
    mutationFn: () => authApi.resendVerification(email),
    onSuccess: () => {
      setFormError(null);
      setResent(true);
    },
    onError: (error) => setFormError(describeError(error)),
  });

  async function tryEnter(): Promise<void> {
    const credentials = pendingCredentials.take();
    if (!credentials) {
      router.dismissTo({ pathname: "/welcome", params: { sheet: "sign-in" } });
      return;
    }
    if (attempting.current) return;
    attempting.current = true;
    setFormError(null);
    try {
      const { token } = await authApi.login(credentials);
      pendingCredentials.clear();
      await rememberSignIn("email");
      await signIn(token);
    } catch (error) {
      if (isEmailNotVerified(error)) setNotConfirmedYet(true);
      else setFormError(describeError(error));
    } finally {
      attempting.current = false;
    }
  }

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active" && pendingCredentials.take()) void tryEnter();
    });
    return () => {
      subscription.remove();
      pendingCredentials.clear();
    };
  }, []);

  return (
    <AuthScreen>
      <AuthHeader
        title="Confirme seu e-mail"
        subtitle={`Enviamos um link para ${email}. Toque em "Confirmar e-mail" no e-mail e volte para cá: você entra sozinho.`}
      />
      {notConfirmedYet ? (
        <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted }}>
          Ainda não vimos a confirmação. Toque no link do e-mail e volte.
        </Text>
      ) : null}
      {resent ? (
        <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.brand }}>
          Se der certo, você receberá um novo e-mail em instantes.
        </Text>
      ) : null}
      <FormError message={formError} />
      <Button label="Já confirmei, entrar" onPress={() => void tryEnter()} />
      <Button
        label="Reenviar e-mail"
        variant="ghost"
        onPress={() => resend.mutate()}
        loading={resend.isPending}
      />
      <TextLink
        label="Voltar"
        onPress={() => router.dismissTo({ pathname: "/welcome", params: { sheet: "sign-in" } })}
      />
    </AuthScreen>
  );
}
