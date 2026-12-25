import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { useInk } from "./ink";
import { fonts, radius, spacing } from "./theme";
import { useShake } from "./useShake";

type CheckRowProps = {
  label: string;
  checked: boolean;
  onToggle: () => void;
  error?: string;
  shakeOn?: unknown;
};

export function CheckRow({ label, checked, onToggle, error, shakeOn }: CheckRowProps) {
  const ink = useInk();
  const shakeStyle = useShake(error, shakeOn);
  return (
    <Animated.View style={shakeStyle}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        onPress={onToggle}
        style={styles.row}
      >
        <View
          style={[
            styles.box,
            checked
              ? { backgroundColor: ink.action, borderColor: ink.action }
              : { borderColor: error ? ink.danger : ink.control },
          ]}
        >
          {checked ? <Text style={[styles.mark, { color: ink.onAction }]}>✓</Text> : null}
        </View>
        <Text style={[styles.label, { color: ink.text }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm + 4, minHeight: 44 },
  box: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm / 2,
    borderWidth: 2,
  },
  mark: { fontFamily: fonts.extraBold, fontSize: 15 },
  label: { flex: 1, fontFamily: fonts.regular, fontSize: 15 },
});
