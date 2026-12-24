import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { useInk } from "./ink";
import { fonts, radius } from "./theme";

type ButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "ghost";
};

export function Button({ label, onPress, loading, disabled, variant = "primary" }: ButtonProps) {
  const inactive = disabled || loading;
  const primary = variant === "primary";
  const ink = useInk();
  const labelColor = primary ? ink.onAction : ink.accent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: primary ? ink.action : "transparent" },
        inactive && styles.inactive,
        pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={labelColor} />
      ) : (
        <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    paddingHorizontal: 24,
  },
  inactive: { opacity: 0.5 },
  pressed: { transform: [{ scale: 0.97 }] },
  label: { fontFamily: fonts.bold, fontSize: 16 },
});
