import { maskTimeOfDay, parseTimeOfDay } from "@happyfit/shared";
import { useEffect, useState } from "react";
import { Keyboard, StyleSheet, TextInput } from "react-native";
import { colors, fonts, radius } from "../../ui/theme";
import { formatTimeOfDay } from "./format";

const FULL_TIME_LENGTH = 5;

type SleepTimeInputProps = {
  label: string;
  minutes: number;
  onTyped: (minutes: number) => void;
  onClose: () => void;
};

export function SleepTimeInput({ label, minutes, onTyped, onClose }: SleepTimeInputProps) {
  const [text, setText] = useState("");

  // Android keeps the field focused when the keyboard is dismissed with the back gesture.
  useEffect(() => {
    const hidden = Keyboard.addListener("keyboardDidHide", onClose);
    return () => hidden.remove();
  }, [onClose]);

  function type(typed: string) {
    const masked = maskTimeOfDay(typed);
    setText(masked);
    if (masked.length < FULL_TIME_LENGTH) return;
    const parsed = parseTimeOfDay(masked);
    if (parsed !== null) onTyped(parsed);
    onClose();
  }

  return (
    <TextInput
      value={text}
      onChangeText={type}
      onBlur={onClose}
      autoFocus
      keyboardType="number-pad"
      maxLength={FULL_TIME_LENGTH}
      placeholder={formatTimeOfDay(minutes)}
      placeholderTextColor="#8274B5"
      selectionColor={colors.sleep}
      accessibilityLabel={`${label}: digite o horário`}
      style={styles.input}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    alignSelf: "stretch",
    padding: 0,
    borderRadius: radius.md,
    backgroundColor: "#1C1440",
    textAlign: "center",
    fontFamily: fonts.extraBold,
    fontSize: 34,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
});
