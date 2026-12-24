import { StyleSheet, Text, View } from "react-native";
import { useInk } from "../../ui/ink";
import { fonts, spacing } from "../../ui/theme";

export function AuthHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const ink = useInk();
  return (
    <View style={styles.header}>
      <Text style={[styles.title, { color: ink.text }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: ink.textMuted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

export function FormError({ message }: { message: string | null }) {
  const ink = useInk();
  if (!message) return null;
  return (
    <Text accessibilityLiveRegion="polite" style={[styles.formError, { color: ink.danger }]}>
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm, paddingBottom: spacing.sm },
  title: { fontFamily: fonts.extraBold, fontSize: 24 },
  subtitle: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  formError: { fontFamily: fonts.medium, fontSize: 14 },
});
