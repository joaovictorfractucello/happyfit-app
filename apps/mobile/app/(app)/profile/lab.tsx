import { Redirect, useRouter } from "expo-router";
import { View } from "react-native";
import { useAccount } from "../../../src/features/auth/account";
import { useResetHatched } from "../../../src/features/hatch/hatch-store";
import { RARITIES, RARITY_LOOKS } from "../../../src/features/hatch/rarity";
import { SubpageScreen } from "../../../src/ui/SubpageScreen";
import { SettingRow } from "../../../src/ui/SettingRow";

export default function LabScreen() {
  const router = useRouter();
  const account = useAccount();
  const { mutateAsync: resetHatched } = useResetHatched(account.data?.id);
  if (!__DEV__) return <Redirect href="/profile" />;

  async function replayHatching() {
    await resetHatched();
    router.push("/hatch");
  }

  return (
    <SubpageScreen backLabel="Perfil" title="Testes">
      <View>
        <SettingRow
          label="Onboarding completo"
          description="Do começo ao ovo, sem mudar suas metas"
          onPress={() => router.push({ pathname: "/goals", params: { rehearsal: "1" } })}
        />
        <SettingRow label="Primeiro ovo da conta" onPress={() => void replayHatching()} />
        {RARITIES.map((rarity) => (
          <SettingRow
            key={rarity}
            label={`Ovo ${RARITY_LOOKS[rarity].label}`}
            onPress={() => router.push({ pathname: "/hatch", params: { rarity } })}
          />
        ))}
      </View>
    </SubpageScreen>
  );
}
