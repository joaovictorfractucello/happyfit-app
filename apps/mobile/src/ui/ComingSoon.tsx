import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fonts, spacing } from "./theme";

export function ComingSoon({ title, message }: { title: string; message: string }) {
  return (
    <SafeAreaView edges={["top"]} style={styles.root}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.body}>
        <Text style={styles.message}>{message}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  title: { fontFamily: fonts.extraBold, fontSize: 28, color: colors.text, letterSpacing: -0.8 },
  body: { flex: 1, alignItems: "center", justifyContent: "center" },
  message: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.textMuted,
    textAlign: "center",
    maxWidth: 280,
  },
});
