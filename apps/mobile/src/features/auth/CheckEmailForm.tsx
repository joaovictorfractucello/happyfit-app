import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { AppState, StyleSheet, Text, View } from "react-native";
import { FormError } from "./AuthHeader";
import { SheetHeader } from "../../ui/SheetHeader";
import { authApi, describeError, isEmailNotVerified } from "./auth-api";
import { pendingCredentials } from "./pending-credentials";
import { rememberLogin } from "./remembered-login";
import { useSession } from "./session";
import { Button } from "../../ui/Button";
import { rememberSignIn } from "./last-sign-in";
import { TextLink } from "../../ui/TextLink";
import { useInk } from "../../ui/ink";
import { fonts, spacing } from "../../ui/theme";

export function CheckEmailForm({ email, onBack }: { email: string; onBack: () => void }) {
  const ink = useInk();
  const { signIn } = useSession();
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
    const waiting = pendingCredentials.take();
    if (!waiting) {
      onBack();
      return;
    }
    if (attempting.current) return;
    attempting.current = true;
    setFormError(null);
    try {
      const { token } = await authApi.login(waiting.credentials);
      pendingCredentials.clear();
      await rememberSignIn("email");
      await signIn(token, waiting.keepSignedIn);
      await rememberLogin(waiting.credentials, waiting.keepSignedIn);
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
    <View style={styles.form}>
      <SheetHeader
        title="Confirme seu e-mail"
        subtitle={`Enviamos um link para ${email}. Toque em "Confirmar e-mail" no e-mail e volte para cá: você entra sozinho.`}
      />
      {notConfirmedYet ? (
        <Text style={[styles.note, { color: ink.textMuted }]}>
          Ainda não vimos a confirmação. Toque no link do e-mail e volte.
        </Text>
      ) : null}
      {resent ? (
        <Text style={[styles.note, { color: ink.accent }]}>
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
      <TextLink label="Voltar para entrar" onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  note: { fontFamily: fonts.medium, fontSize: 14, textAlign: "center" },
});
