import { Redirect, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler, View } from "react-native";
import { useAccount } from "../../../src/features/auth/account";
import { useDay } from "../../../src/features/day/day-api";
import { FoodVictory } from "../../../src/features/day/FoodVictory";
import { useXpBeforeToday } from "../../../src/features/day/GoalReward";
import { SleepVictory } from "../../../src/features/day/SleepVictory";
import type { VictoryPillar } from "../../../src/features/day/victory-seen";
import { WaterVictory } from "../../../src/features/day/WaterVictory";
import { useToday } from "../../../src/features/day/today";
import { useResetHatched } from "../../../src/features/hatch/hatch-store";
import { RARITIES, RARITY_LOOKS } from "../../../src/features/hatch/rarity";
import { SubpageScreen } from "../../../src/ui/SubpageScreen";
import { SettingRow } from "../../../src/ui/SettingRow";

const VICTORIES = [
  { pillar: "food", label: "Vitória da Alimentação" },
  { pillar: "water", label: "Vitória da Água" },
  { pillar: "sleep", label: "Vitória do Sono" },
] as const;

export default function LabScreen() {
  const router = useRouter();
  const account = useAccount();
  const { mutateAsync: resetHatched } = useResetHatched(account.data?.id);
  const { data: day } = useDay(useToday());
  const [celebrating, setCelebrating] = useState<VictoryPillar>();
  const xpBefore = {
    food: useXpBeforeToday(day, "food"),
    water: useXpBeforeToday(day, "water"),
    sleep: useXpBeforeToday(day, "sleep"),
  };
  useEffect(() => {
    if (!celebrating) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      setCelebrating(undefined);
      return true;
    });
    return () => subscription.remove();
  }, [celebrating]);

  if (!__DEV__) return <Redirect href="/profile" />;

  function leaveVictory() {
    setCelebrating(undefined);
  }

  async function replayHatching() {
    await resetHatched();
    router.push("/hatch");
  }

  return (
    <>
      <SubpageScreen backLabel="Perfil" title="Testes">
        <View>
          <SettingRow
            label="Onboarding completo"
            description="Do começo ao ovo, sem mudar suas metas"
            onPress={() => router.push({ pathname: "/goals", params: { rehearsal: "1" } })}
          />
          {VICTORIES.map(({ pillar, label }) => (
            <SettingRow
              key={pillar}
              label={label}
              description="Com os números de hoje, sem mudar nada"
              onPress={() => setCelebrating(pillar)}
            />
          ))}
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
      {day && celebrating === "food" ? (
        <FoodVictory day={day} visible xpBefore={xpBefore.food} onLeave={leaveVictory} />
      ) : null}
      {day && celebrating === "water" ? (
        <WaterVictory
          day={{ ...day, waterMl: Math.max(day.waterMl, day.goals.waterMl) }}
          xpBefore={xpBefore.water}
          onLeave={leaveVictory}
        />
      ) : null}
      {day && celebrating === "sleep" ? (
        <SleepVictory day={day} xpBefore={xpBefore.sleep} onLeave={leaveVictory} />
      ) : null}
    </>
  );
}
