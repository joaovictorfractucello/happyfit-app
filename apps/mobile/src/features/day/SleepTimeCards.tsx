import * as Haptics from "expo-haptics";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { StepPressable } from "../../ui/StepPressable";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { Glyph } from "../home/HomeIcons";
import { formatTimeOfDay } from "./format";
import { shiftTime, SLEEP_STEP_MINUTES, type SleepTimes } from "./SleepDial";
import { SleepMarker } from "./SleepMarker";
import { SleepTimeInput } from "./SleepTimeInput";

const CARDS = [
  { key: "bedMinutes", label: "Deitei" },
  { key: "wakeMinutes", label: "Acordei" },
] as const;

type SleepTimeCardsProps = { times: SleepTimes; onChange: (times: SleepTimes) => void };

export function SleepTimeCards({ times, onChange }: SleepTimeCardsProps) {
  const [typing, setTyping] = useState<keyof SleepTimes>();

  const stopTyping = useCallback(() => setTyping(undefined), []);

  function set(key: keyof SleepTimes, minutes: number) {
    const next = { ...times, [key]: minutes };
    if (next.bedMinutes === next.wakeMinutes) return;
    void Haptics.selectionAsync();
    onChange(next);
  }

  return (
    <View style={styles.row}>
      {CARDS.map(({ key, label }) => (
        <View key={key} style={styles.card}>
          <View style={styles.title}>
            <SleepMarker time={key} size={30} />
            <Text style={styles.label}>{label}</Text>
          </View>
          {typing === key ? (
            <SleepTimeInput
              label={label}
              minutes={times[key]}
              onTyped={(minutes) => set(key, minutes)}
              onClose={stopTyping}
            />
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${label} às ${formatTimeOfDay(times[key])}. Tocar para digitar`}
              onPress={() => setTyping(key)}
            >
              <Text style={styles.time}>{formatTimeOfDay(times[key])}</Text>
            </Pressable>
          )}
          <View style={styles.buttons}>
            {([-1, 1] as const).map((direction) => (
              <StepPressable
                key={direction}
                accessibilityRole="button"
                accessibilityLabel={`${label}: ${SLEEP_STEP_MINUTES} minutos ${direction > 0 ? "mais tarde" : "mais cedo"}`}
                onPress={() => set(key, shiftTime(times[key], direction))}
                stepColor="#1C1440"
                style={styles.button}
                faceStyle={styles.buttonFace}
              >
                <Glyph name={direction > 0 ? "plus" : "minus"} color={colors.text} size={20} />
              </StepPressable>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm },
  card: {
    flex: 1,
    alignItems: "center",
    gap: spacing.xs,
    padding: spacing.sm + spacing.xs,
    borderRadius: radius.md,
    backgroundColor: "#2B2158",
    boxShadow: "0px 5px 0px #0D0824",
  },
  title: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  label: { fontFamily: fonts.bold, fontSize: 17, color: "#DCD1FF" },
  time: {
    fontFamily: fonts.extraBold,
    fontSize: 34,
    color: colors.text,
    fontVariant: ["tabular-nums"],
    textDecorationLine: "underline",
    textDecorationColor: "#8274B5",
  },
  buttons: { flexDirection: "row", gap: spacing.sm, alignSelf: "stretch" },
  button: { flex: 1 },
  buttonFace: {
    height: 44,
    backgroundColor: "#4F3F92",
  },
});
