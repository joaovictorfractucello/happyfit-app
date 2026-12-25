import { Pressable, StyleSheet, Text } from "react-native";
import { useInk } from "./ink";
import { fonts } from "./theme";

export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  const ink = useInk();
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={styles.link}>
      <Text style={[styles.label, { color: ink.textMuted }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  label: { fontFamily: fonts.medium, fontSize: 13 },
});
