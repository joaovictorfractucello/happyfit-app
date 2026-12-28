import { useRouter } from "expo-router";
import { Alert, View } from "react-native";
import { useAccount } from "../../../src/features/auth/account";
import { FormError } from "../../../src/features/auth/AuthHeader";
import { describeError } from "../../../src/features/auth/auth-api";
import { openPrivacyPolicy, openTermsOfUse } from "../../../src/features/legal/LegalLinks";
import { ExportRow } from "../../../src/features/profile/ExportRow";
import { useWithdrawAi } from "../../../src/features/profile/profile-api";
import { SubpageScreen } from "../../../src/ui/SubpageScreen";
import { SettingRow } from "../../../src/ui/SettingRow";

export default function PrivacyScreen() {
  const router = useRouter();
  const account = useAccount();
  const withdrawAi = useWithdrawAi();
  if (!account.data) return null;
  const aiAccepted = account.data.consents.includes("AI");

  function confirmWithdrawAi() {
    Alert.alert(
      "Desligar a IA?",
      "Seus pratos não serão mais enviados ao Google. Você continua registrando à mão e pode ligar de novo depois.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Desligar", style: "destructive", onPress: () => withdrawAi.mutate() },
      ],
    );
  }

  return (
    <SubpageScreen backLabel="Perfil" title="Privacidade">
      <View>
        <ExportRow />
        <SettingRow
          label="IA nos pratos"
          description={
            aiAccepted
              ? "Ligada. Toque para desligar"
              : "Desligada. O app pergunta de novo quando você analisar um prato"
          }
          busy={withdrawAi.isPending}
          onPress={aiAccepted ? confirmWithdrawAi : undefined}
        />
        <SettingRow label="Política de privacidade" onPress={openPrivacyPolicy} />
        <SettingRow label="Termos de uso" onPress={openTermsOfUse} />
        <SettingRow
          label="Excluir conta"
          description="Apaga tudo e retira a permissão dos dados de saúde"
          danger
          onPress={() => router.push("/delete-account")}
        />
      </View>
      <FormError message={withdrawAi.isError ? describeError(withdrawAi.error) : null} />
    </SubpageScreen>
  );
}
