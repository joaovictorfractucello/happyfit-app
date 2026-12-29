import { usePathname } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BottomSheet } from "../../ui/BottomSheet";
import { useInk } from "../../ui/ink";
import { fonts, spacing } from "../../ui/theme";
import { useAccount } from "../auth/account";
import { useDay, useLevels, type Day } from "../day/day-api";
import { useToday } from "../day/today";
import { useHatched } from "../hatch/hatch-store";
import { Guide } from "../onboarding/Guide";
import { StepButton } from "../onboarding/StepButton";
import { useUpdateStatus } from "../version/useUpdateStatus";
import { askNotificationPermission } from "./notifications";
import {
  switchAllReminders,
  useReminderSwitches,
  useSaveReminderSwitches,
} from "./reminder-preferences";

// Long enough for a level-up to take the screen first.
const SETTLE_MS = 1200;

const hasRecords = (day: Day | undefined) =>
  Boolean(day && (day.meals.length > 0 || day.waterMl > 0 || day.sleepHours !== null));

export function ReminderOffer() {
  const onHome = usePathname() === "/";
  const { data: account } = useAccount();
  const { data: switches } = useReminderSwitches(account?.id);
  const { data: hatched } = useHatched(account?.id);
  const { data: day } = useDay(useToday());
  const { isFetching: levelsChanging } = useLevels();
  const updateOffered = useUpdateStatus() !== "current";
  const { mutate: saveSwitches } = useSaveReminderSwitches(account?.id);
  const [offered, setOffered] = useState(false);

  const neverAsked = switches === null;
  const ready =
    neverAsked &&
    onHome &&
    hatched === true &&
    hasRecords(day) &&
    !levelsChanging &&
    !updateOffered;

  useEffect(() => {
    if (!ready || offered) return;
    const timer = setTimeout(() => setOffered(true), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [offered, ready]);

  function accept() {
    saveSwitches(switchAllReminders(true));
    void askNotificationPermission();
  }

  const decline = () => saveSwitches(switchAllReminders(false));

  if (!offered) return null;
  return (
    <BottomSheet open={neverAsked && onHome} onClose={decline}>
      <Offer onAccept={accept} onDecline={decline} />
    </BottomSheet>
  );
}

function Offer({ onAccept, onDecline }: { onAccept: () => void; onDecline: () => void }) {
  const ink = useInk();
  return (
    <View style={styles.offer}>
      <View style={styles.penguin}>
        <Guide pose="waving" height={230} />
      </View>
      <Text accessibilityRole="header" style={[styles.title, { color: ink.text }]}>
        Posso te lembrar?
      </Text>
      <Text style={[styles.text, { color: ink.textMuted }]}>
        Eu aviso a hora do prato, da água e do sono. Você escolhe quais no Perfil.
      </Text>
      <StepButton label="Sim, me lembra" onPress={onAccept} />
      <Pressable accessibilityRole="button" onPress={onDecline} style={styles.later}>
        <Text style={[styles.laterLabel, { color: ink.accent }]}>Agora não</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  offer: { gap: spacing.md },
  penguin: { alignItems: "center" },
  title: { fontFamily: fonts.extraBold, fontSize: 30, textAlign: "center" },
  text: { fontFamily: fonts.semiBold, fontSize: 18, lineHeight: 26, textAlign: "center" },
  later: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  laterLabel: { fontFamily: fonts.bold, fontSize: 18 },
});
