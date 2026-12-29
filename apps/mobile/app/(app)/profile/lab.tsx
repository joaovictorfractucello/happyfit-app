import { Redirect, useRouter } from "expo-router";
import {
  evolutionBetween,
  PENGUIN_STAGES,
  REMINDER_KINDS,
  dailyReminderText,
  type Evolution,
  type LevelSummary,
} from "@happyfit/shared";
import { useEffect, useState } from "react";
import { BackHandler, Pressable, StyleSheet, View } from "react-native";
import { useAccount } from "../../../src/features/auth/account";
import { useDay, useLevels } from "../../../src/features/day/day-api";
import { FoodVictory } from "../../../src/features/day/FoodVictory";
import { useXpBeforeToday } from "../../../src/features/day/GoalReward";
import { SleepVictory } from "../../../src/features/day/SleepVictory";
import type { VictoryPillar } from "../../../src/features/day/victory-seen";
import { WaterVictory } from "../../../src/features/day/WaterVictory";
import { useToday } from "../../../src/features/day/today";
import { LevelRing } from "../../../src/features/home/LevelRing";
import { useResetHatched } from "../../../src/features/hatch/hatch-store";
import { RARITIES, RARITY_LOOKS } from "../../../src/features/hatch/rarity";
import { LevelUp } from "../../../src/features/level-up/LevelUp";
import { PenguinEvolution } from "../../../src/features/level-up/PenguinEvolution";
import { sendTestReminder } from "../../../src/features/reminders/notifications";
import { UpdateRequired } from "../../../src/features/version/UpdateRequired";
import { UpdateSheet } from "../../../src/features/version/UpdateSheet";
import { SubpageScreen } from "../../../src/ui/SubpageScreen";
import { SettingRow } from "../../../src/ui/SettingRow";
import { colors } from "../../../src/ui/theme";

const VICTORIES = [
  { pillar: "food", label: "Vitória da Alimentação" },
  { pillar: "water", label: "Vitória da Água" },
  { pillar: "sleep", label: "Vitória do Sono" },
] as const;

const EVOLUTIONS = PENGUIN_STAGES.flatMap(
  ({ fromLevel }) => evolutionBetween(fromLevel - 1, fromLevel) ?? [],
);

export default function LabScreen() {
  const router = useRouter();
  const account = useAccount();
  const { mutateAsync: resetHatched } = useResetHatched(account.data?.id);
  const { data: day } = useDay(useToday());
  const { data: levels } = useLevels();
  const [celebrating, setCelebrating] = useState<VictoryPillar>();
  const [levelUp, setLevelUp] = useState<LevelSummary>();
  const [evolution, setEvolution] = useState<Evolution>();
  const [party, setParty] = useState<LevelSummary>();
  const [offeringUpdate, setOfferingUpdate] = useState(false);
  const [requiringUpdate, setRequiringUpdate] = useState(false);
  const xpBefore = {
    food: useXpBeforeToday(day, "food"),
    water: useXpBeforeToday(day, "water"),
    sleep: useXpBeforeToday(day, "sleep"),
  };
  useEffect(() => {
    if (!celebrating && !requiringUpdate) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      setCelebrating(undefined);
      setRequiringUpdate(false);
      return true;
    });
    return () => subscription.remove();
  }, [celebrating, requiringUpdate]);

  if (!__DEV__) return <Redirect href="/profile" />;

  function leaveVictory() {
    setCelebrating(undefined);
  }

  const nextLevel = levels && { ...levels, level: levels.level + 1, xpIntoLevel: 15 };

  function startParty() {
    setParty(levels);
    setTimeout(() => setParty((shown) => shown && nextLevel), 600);
  }

  async function replayHatching() {
    await resetHatched();
    router.push("/hatch");
  }

  return (
    <>
      <SubpageScreen backLabel="Perfil" title="Testes">
        <View>
          {REMINDER_KINDS.map((kind) => (
            <SettingRow
              key={kind}
              label={`Lembrete: ${dailyReminderText(kind, new Date()).title}`}
              description="Toque e saia do app; chega em 10 segundos"
              onPress={() => void sendTestReminder(kind)}
            />
          ))}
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
          <SettingRow
            label="Subir de nível"
            description="Do seu nível para o próximo, sem gravar nada"
            onPress={() => setLevelUp(nextLevel)}
          />
          {EVOLUTIONS.map((next) => (
            <SettingRow
              key={next.to.id}
              label={`Evolução para ${next.to.name}`}
              onPress={() => setEvolution(next)}
            />
          ))}
          <SettingRow
            label="Festinha do pinguim"
            description="Sobe um nível no Início; toque para fechar"
            onPress={startParty}
          />
          <SettingRow label="Aviso de versão nova" onPress={() => setOfferingUpdate(true)} />
          <SettingRow
            label="Versão obrigatória"
            description="Volte para fechar"
            onPress={() => setRequiringUpdate(true)}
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
      <UpdateSheet open={offeringUpdate} onClose={() => setOfferingUpdate(false)} />
      {requiringUpdate ? <UpdateRequired /> : null}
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
      {levelUp ? (
        <View style={StyleSheet.absoluteFill}>
          <LevelUp
            fromLevel={levelUp.level - 1}
            levels={levelUp}
            onLeave={() => setLevelUp(undefined)}
          />
        </View>
      ) : null}
      {evolution ? (
        <View style={StyleSheet.absoluteFill}>
          <PenguinEvolution evolution={evolution} onLeave={() => setEvolution(undefined)} />
        </View>
      ) : null}
      {party ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar a festinha"
          onPress={() => setParty(undefined)}
          style={styles.party}
        >
          <LevelRing levels={party} reactionKey={0} />
        </Pressable>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  party: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
});
