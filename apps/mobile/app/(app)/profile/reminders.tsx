import { REMINDER_KINDS, type ReminderKind } from "@happyfit/shared";
import { View } from "react-native";
import { useAccount } from "../../../src/features/auth/account";
import { FormError } from "../../../src/features/auth/AuthHeader";
import {
  switchAllReminders,
  useReminderSwitches,
  useSaveReminderSwitches,
} from "../../../src/features/reminders/reminder-preferences";
import { useNotificationPermission } from "../../../src/features/reminders/useNotificationPermission";
import { SettingRow } from "../../../src/ui/SettingRow";
import { SubpageScreen } from "../../../src/ui/SubpageScreen";

const ROWS: Record<ReminderKind, { label: string; description: string }> = {
  sleep: { label: "Sono", description: "De manhã, se faltar anotar a noite" },
  meal: { label: "Pratos", description: "Depois do almoço e do jantar" },
  water: { label: "Água", description: "À tarde, se você bebeu pouco" },
  almostThere: { label: "Quase lá", description: "À noite, se falta pouca água" },
  missYou: { label: "Saudade", description: "Se você sumir por uns dias" },
};

export default function RemindersScreen() {
  const { data: account } = useAccount();
  const { data: saved } = useReminderSwitches(account?.id);
  const { mutate: saveSwitches, isError } = useSaveReminderSwitches(account?.id);
  const { blocked, ask, unblock } = useNotificationPermission();
  if (saved === undefined) return null;

  const switches = saved ?? switchAllReminders(false);
  const anyOn = REMINDER_KINDS.some((kind) => switches[kind]);

  function toggle(kind: ReminderKind) {
    const turningOn = !switches[kind];
    saveSwitches({ ...switches, [kind]: turningOn });
    if (turningOn && blocked) void ask();
  }

  return (
    <SubpageScreen backLabel="Perfil" title="Lembretes">
      <View>
        {anyOn && blocked ? (
          <SettingRow
            label="Avisos bloqueados no celular"
            description="Toque para liberar"
            danger
            onPress={() => void unblock()}
          />
        ) : null}
        {REMINDER_KINDS.map((kind) => (
          <SettingRow
            key={kind}
            {...ROWS[kind]}
            checked={switches[kind]}
            onPress={() => toggle(kind)}
          />
        ))}
      </View>
      <FormError message={isError ? "Não consegui salvar. Tente de novo." : null} />
    </SubpageScreen>
  );
}
