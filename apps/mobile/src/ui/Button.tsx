import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { useInk } from "./ink";
import { fonts, radius } from "./theme";

type Variant = "primary" | "danger" | "ghost";

type ButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: Variant;
};

export function Button({ label, onPress, loading, disabled, variant = "primary" }: ButtonProps) {
  const inactive = disabled || loading;
  const ink = useInk();
  const looks = {
    primary: { fill: ink.action, label: ink.onAction },
    danger: { fill: ink.danger, label: ink.onDanger },
    ghost: { fill: "transparent", label: ink.accent },
  };
  const { fill, label: labelColor } = looks[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: fill },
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
