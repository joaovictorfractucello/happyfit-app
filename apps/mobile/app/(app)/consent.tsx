import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { AuthHeader, FormError } from "../../src/features/auth/AuthHeader";
import { accountQueryKey, type Account } from "../../src/features/auth/account";
import { describeError } from "../../src/features/auth/auth-api";
import { useSession } from "../../src/features/auth/session";
import { api } from "../../src/lib/api-client";
import { Button } from "../../src/ui/Button";
import { CheckRow } from "../../src/ui/CheckRow";
import { Screen } from "../../src/ui/Screen";
import { TextLink } from "../../src/ui/TextLink";

export default function ConsentScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { signOut } = useSession();
  const [accepted, setAccepted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const record = useMutation({
    mutationFn: () => api.post<Account>("/me/consents", { health: true }),
    onSuccess: (account) => queryClient.setQueryData(accountQueryKey, account),
    onError: (error) => setFormError(describeError(error)),
  });

  return (
    <Screen>
      <AuthHeader
        title="Seus dados de saúde"
        subtitle="Para calcular suas metas e acompanhar sua evolução, o HappyFit guarda o que você registra: refeições, água, sono, peso e altura. Esses dados são seus e ficam ligados só à sua conta."
      />
      <CheckRow
        label="Concordo que o HappyFit trate meus dados de saúde para isso"
        checked={accepted}
        onToggle={() => setAccepted(!accepted)}
      />
      <FormError message={formError} />
      <Button
        label="Continuar"
        onPress={() => record.mutate()}
        disabled={!accepted}
        loading={record.isPending}
      />
      <TextLink label="Sair" onPress={() => void signOut()} />
      <TextLink label="Excluir minha conta" onPress={() => router.push("/delete-account")} />
    </Screen>
  );
}
