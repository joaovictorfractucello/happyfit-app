import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CaptureIcon } from "../features/meals/CaptureIcon";
import { ScreenHeader } from "./ScreenHeader";
import { SnowBackdrop } from "./SnowBackdrop";
import { colors, fonts, spacing } from "./theme";

export function LockedScreen({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.root}>
      <SnowBackdrop />
      <SafeAreaView edges={["top"]} style={styles.content}>
        <ScreenHeader title={title} />
        <View style={styles.body}>
          <CaptureIcon name="lock" size={40} color={colors.textMuted} />
          <Text style={styles.soon}>Em breve</Text>
          <Text style={styles.message}>{message}</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1, paddingHorizontal: spacing.lg - 4, paddingTop: spacing.md },
  body: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  soon: { fontFamily: fonts.extraBold, fontSize: 20, color: colors.text },
  message: {
    maxWidth: 280,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    color: colors.textMuted,
  },
});
