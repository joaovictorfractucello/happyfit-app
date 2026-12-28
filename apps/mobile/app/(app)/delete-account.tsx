import { PASSWORD_MAX_LENGTH } from "@happyfit/shared";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { hasAllConsents, useAccount, type Account } from "../../src/features/auth/account";
import { FormError } from "../../src/features/auth/AuthHeader";
import { describeError } from "../../src/features/auth/auth-api";
import { FormHeader } from "../../src/features/profile/FormHeader";
import { useDeleteAccount } from "../../src/features/profile/profile-api";
import { Button } from "../../src/ui/Button";
import { Field } from "../../src/ui/Field";
import { Screen } from "../../src/ui/Screen";
import { colors, fonts, radius } from "../../src/ui/theme";

const LOSSES = [
  "Refeições, água, sono e metas",
  "Seu pinguim, o nível e todo o XP",
  "Seu nome, e-mail e senha",
];

export default function DeleteAccountScreen() {
  const account = useAccount();
  return account.data ? <DeleteAccountForm account={account.data} /> : null;
}

function DeleteAccountForm({ account }: { account: Account }) {
  const deleteAccount = useDeleteAccount(account.id);
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  function submit() {
    setAttempt((current) => current + 1);
    if (account.hasPassword && !password) {
      setFieldError("Digite sua senha.");
      return;
    }
    deleteAccount.mutate(account.hasPassword ? { password } : {});
  }

  return (
    <Screen>
      <FormHeader
        backLabel={account.blocked || !hasAllConsents(account) ? undefined : "Privacidade"}
        title="Excluir conta"
        subtitle="Também retira a permissão de guardar seus dados de saúde. Não dá para desfazer nem recuperar."
      />
      <View style={styles.losses}>
        <Text style={styles.lossesTitle}>O que será apagado</Text>
        {LOSSES.map((loss) => (
          <View key={loss} style={styles.loss}>
            <View style={styles.bullet} />
            <Text style={styles.lossText}>{loss}</Text>
          </View>
        ))}
      </View>
      {account.hasPassword ? (
        <Field
          label="Sua senha"
          placeholder="Para confirmar que é você"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setFieldError(undefined);
          }}
          shakeOn={attempt}
          error={fieldError}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          maxLength={PASSWORD_MAX_LENGTH}
        />
      ) : null}
      <FormError message={deleteAccount.isError ? describeError(deleteAccount.error) : null} />
      <Button
        label="Excluir minha conta"
        variant="danger"
        onPress={submit}
        loading={deleteAccount.isPending}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  losses: { gap: 12, paddingBottom: 8 },
  lossesTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  loss: { flexDirection: "row", gap: 12 },
  bullet: {
    width: 7,
    height: 7,
    marginTop: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.danger,
  },
  lossText: { flex: 1, fontFamily: fonts.medium, fontSize: 16, lineHeight: 23, color: colors.text },
});
