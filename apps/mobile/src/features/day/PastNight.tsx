import { sleepHoursBetween } from "@happyfit/shared";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts, spacing } from "../../ui/theme";
import { Glyph } from "../home/HomeIcons";
import type { Day } from "./day-api";
import { formatHours, formatTimeOfDay } from "./format";
import { sameTimes, savedTimes, USUAL_TIMES } from "./sleep-times";
import { PillarButton } from "./PillarButton";
import type { SleepTimes } from "./SleepDial";
import { SleepTimeCards } from "./SleepTimeCards";
import { useHasTimeArrived } from "./today";

type PastNightProps = { day: Day; onRegister: (times: SleepTimes) => void };

export function PastNight({ day, onRegister }: PastNightProps) {
  const [picked, setPicked] = useState<SleepTimes>();
  const saved = savedTimes(day);
  const times = picked ?? saved ?? USUAL_TIMES;
  const registered = sameTimes(saved, times);
  const woken = useHasTimeArrived(day.date, times.wakeMinutes);
  const hours = picked ? sleepHoursBetween(picked.bedMinutes, picked.wakeMinutes) : day.sleepHours;

  function register() {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onRegister(times);
  }

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Glyph name="moon" color={colors.sleep} size={24} />
        <Text style={styles.title} accessibilityRole="header">
          Sono
        </Text>
        <Text style={styles.hours}>{hours === null ? "Não anotado" : formatHours(hours)}</Text>
      </View>
      <SleepTimeCards times={times} onChange={setPicked} />
      <PillarButton
        pillar="sleep"
        label={
          registered
            ? "Noite registrada"
            : woken
              ? "Registrar noite"
              : `Ainda não são ${formatTimeOfDay(times.wakeMinutes)}`
        }
        disabled={registered || !woken}
        onPress={register}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  header: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 4 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 18, color: colors.text, letterSpacing: -0.3 },
  hours: {
    fontFamily: fonts.extraBold,
    fontSize: 20,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
});
