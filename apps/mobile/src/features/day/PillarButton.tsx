import { StyleSheet, Text } from "react-native";
import { StepPressable } from "../../ui/StepPressable";
import { colors, fonts } from "../../ui/theme";

const PILLARS = {
  food: { face: colors.food, step: "#B9571C", ink: "#2B1206" },
  water: { face: colors.brand, step: "#4F8BAC", ink: colors.onBrand },
  sleep: { face: colors.sleep, step: "#6B4FC0", ink: "#150F2B" },
} as const;

type PillarButtonProps = {
  pillar: keyof typeof PILLARS;
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export function PillarButton({ pillar, label, onPress, disabled = false }: PillarButtonProps) {
  const { face, step, ink } = PILLARS[pillar];
  return (
    <StepPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      stepColor={step}
      style={disabled && styles.disabled}
      faceStyle={[styles.button, { backgroundColor: face }]}
    >
      <Text style={[styles.label, { color: ink }]}>{label}</Text>
    </StepPressable>
  );
}

const styles = StyleSheet.create({
  button: { height: 60 },
  label: { fontFamily: fonts.extraBold, fontSize: 20 },
  disabled: { opacity: 0.5 },
});
