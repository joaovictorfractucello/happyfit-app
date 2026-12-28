import { useRouter } from "expo-router";
import { View } from "react-native";
import { useAccount } from "../../../src/features/auth/account";
import { SubpageScreen } from "../../../src/ui/SubpageScreen";
import { SettingRow } from "../../../src/ui/SettingRow";

export default function ProfileAccountScreen() {
  const router = useRouter();
  const account = useAccount();
  if (!account.data) return null;
  const { name, email, hasPassword } = account.data;

  return (
    <SubpageScreen backLabel="Perfil" title="Conta">
      <View>
        <SettingRow label="Nome" description={name} onPress={() => router.push("/edit-name")} />
        <SettingRow label="E-mail" description={email} />
        {hasPassword ? (
          <SettingRow
            label="Trocar senha"
            description="Os outros aparelhos são desconectados"
            onPress={() => router.push("/change-password")}
          />
        ) : null}
      </View>
    </SubpageScreen>
  );
}
