import { StyleSheet, Text, View } from "react-native";
import { useInk } from "../../ui/ink";
import { fonts, spacing } from "../../ui/theme";

export function SheetHeader({ title, subtitle }: { title: string; subtitle: string }) {
  const ink = useInk();
  return (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={[styles.title, { color: ink.text }]}>
        {title}
      </Text>
      <Text style={[styles.subtitle, { color: ink.textMuted }]}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: "center", gap: spacing.xs, paddingBottom: spacing.sm },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 26,
    letterSpacing: -0.6,
    textAlign: "center",
  },
  subtitle: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, textAlign: "center" },
});
