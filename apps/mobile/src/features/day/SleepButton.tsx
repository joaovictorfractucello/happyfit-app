import { StyleSheet, Text } from "react-native";
import { StepPressable } from "../../ui/StepPressable";
import { colors, fonts } from "../../ui/theme";

type SleepButtonProps = { label: string; onPress: () => void; disabled?: boolean };

export function SleepButton({ label, onPress, disabled = false }: SleepButtonProps) {
  return (
    <StepPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      stepColor="#6B4FC0"
      style={disabled && styles.disabled}
      faceStyle={styles.button}
    >
      <Text style={styles.label}>{label}</Text>
    </StepPressable>
  );
}

const styles = StyleSheet.create({
  button: { height: 60, backgroundColor: colors.sleep },
  label: { fontFamily: fonts.extraBold, fontSize: 20, color: "#150F2B" },
  disabled: { opacity: 0.5 },
});
