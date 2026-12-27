import { Pressable, StyleSheet, Text, View } from "react-native";
import { Stroke } from "../features/home/HomeIcons";
import { colors, fonts } from "./theme";

type ScreenHeaderProps = {
  title: string;
  eyebrow?: string;
  back?: { label: string; onPress: () => void };
};

export function ScreenHeader({ title, eyebrow, back }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Voltar para ${back.label}`}
          onPress={back.onPress}
          hitSlop={8}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <Stroke name="previous" color={colors.brand} size={18} />
          <Text style={styles.backLabel}>{back.label}</Text>
        </Pressable>
      ) : null}
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: 2, paddingHorizontal: 4 },
  back: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    marginLeft: -4,
  },
  backLabel: { fontFamily: fonts.bold, fontSize: 15, color: colors.brand },
  eyebrow: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  title: { fontFamily: fonts.extraBold, fontSize: 28, color: colors.text, letterSpacing: -0.8 },
  pressed: { opacity: 0.6 },
});
