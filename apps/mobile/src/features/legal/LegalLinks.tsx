import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { API_URL } from "../../lib/config";
import { useInk } from "../../ui/ink";
import { fonts, spacing } from "../../ui/theme";

export const openPrivacyPolicy = () => void Linking.openURL(`${API_URL}/privacy`);
export const openTermsOfUse = () => void Linking.openURL(`${API_URL}/terms`);

export function LegalLinks() {
  return (
    <View style={styles.links}>
      <LegalLink label="Política de privacidade" onPress={openPrivacyPolicy} />
      <LegalLink label="Termos de uso" onPress={openTermsOfUse} />
    </View>
  );
}

function LegalLink({ label, onPress }: { label: string; onPress: () => void }) {
  const ink = useInk();
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={styles.link}>
      <Text style={[styles.label, { color: ink.textMuted }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  links: { flexDirection: "row", justifyContent: "center", gap: spacing.lg },
  link: { minHeight: 44, justifyContent: "center" },
  label: { fontFamily: fonts.medium, fontSize: 14, textDecorationLine: "underline" },
});
