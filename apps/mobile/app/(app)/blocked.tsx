import { useRouter } from "expo-router";
import { View } from "react-native";
import { AuthHeader } from "../../src/features/auth/AuthHeader";
import { useSession } from "../../src/features/auth/session";
import { ExportRow } from "../../src/features/profile/ExportRow";
import { Button } from "../../src/ui/Button";
import { Screen } from "../../src/ui/Screen";
import { SettingRow } from "../../src/ui/SettingRow";

export default function BlockedScreen() {
  const router = useRouter();
  const { signOut } = useSession();
  return (
    <Screen>
      <AuthHeader
        title="Conta bloqueada"
        subtitle="O HappyFit é só para maiores de 18 anos. Você ainda pode baixar seus dados ou excluir a conta."
      />
      <View>
        <ExportRow />
        <SettingRow
          label="Excluir conta"
          description="Apaga tudo, na hora"
          danger
          onPress={() => router.push("/delete-account")}
        />
      </View>
      <Button label="Sair" variant="ghost" onPress={() => void signOut()} />
    </Screen>
  );
}
