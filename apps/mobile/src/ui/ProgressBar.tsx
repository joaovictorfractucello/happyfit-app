import { StyleSheet, View } from "react-native";
import { colors, radius, spacing } from "./theme";

export function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: current }}
      style={styles.row}
    >
      {Array.from({ length: total }, (_, index) => (
        <View key={index} style={[styles.segment, index < current && styles.done]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.xs },
  segment: { flex: 1, height: 4, borderRadius: radius.pill, backgroundColor: colors.line },
  done: { backgroundColor: colors.brand },
});
