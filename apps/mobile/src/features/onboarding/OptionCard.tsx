import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius, spacing } from "../../ui/theme";

const STEP_HEIGHT = 4;

type OptionCardProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  selected: boolean;
  onPress: () => void;
};

export function OptionCard({ title, description, icon, selected, onPress }: OptionCardProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={styles.base}
    >
      {({ pressed }) => (
        <>
          <View style={[styles.step, selected && styles.selectedStep]} />
          <View style={[styles.face, selected && styles.selectedFace, pressed && styles.pressed]}>
            {icon}
            <View style={styles.texts}>
              <Text style={[styles.title, selected && styles.selectedTitle]}>{title}</Text>
              {description ? <Text style={styles.description}>{description}</Text> : null}
            </View>
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingBottom: STEP_HEIGHT },
  step: {
    ...StyleSheet.absoluteFill,
    top: STEP_HEIGHT,
    borderRadius: radius.md,
    backgroundColor: colors.line,
  },
  selectedStep: { backgroundColor: colors.brand },
  face: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  selectedFace: { borderColor: colors.brand, backgroundColor: colors.raise },
  pressed: { transform: [{ translateY: STEP_HEIGHT }] },
  texts: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  selectedTitle: { color: colors.brand },
  description: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 20,
    color: colors.textMuted,
  },
});
