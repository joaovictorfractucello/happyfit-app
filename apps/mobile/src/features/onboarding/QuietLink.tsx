import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts } from "../../ui/theme";

export function QuietLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.6 },
  label: { fontFamily: fonts.bold, fontSize: 16, color: colors.textMuted },
});
