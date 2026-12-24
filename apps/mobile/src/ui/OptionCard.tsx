import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius, spacing } from "./theme";

type OptionCardProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  selected?: boolean;
  onPress: () => void;
};

export function OptionCard({ title, description, icon, selected, onPress }: OptionCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.card, selected && styles.selected, pressed && styles.pressed]}
    >
      {icon}
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.brand },
  pressed: { transform: [{ scale: 0.98 }] },
  texts: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  description: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
});
