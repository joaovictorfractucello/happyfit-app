import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fonts, spacing } from "../../ui/theme";
import { Guide } from "../onboarding/Guide";
import { StepButton } from "../onboarding/StepButton";
import { openDownload } from "./open-download";

const TALLEST_PENGUIN = 400;

export function UpdateRequired() {
  const { height } = useWindowDimensions();
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.message}>
        <Text accessibilityRole="header" style={styles.title}>
          Atualize para{"\n"}continuar
        </Text>
        <Text style={styles.text}>
          Esta versão parou de funcionar. Seus registros estão salvos.
        </Text>
      </View>
      <View style={styles.penguin}>
        <Guide pose="pointing" height={Math.min(height * 0.45, TALLEST_PENGUIN)} />
      </View>
      <StepButton label="Baixar atualização" onPress={openDownload} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    padding: spacing.lg,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  message: { gap: spacing.md, paddingTop: spacing.xl },
  title: { fontFamily: fonts.extraBold, fontSize: 30, textAlign: "center", color: colors.text },
  text: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    lineHeight: 26,
    textAlign: "center",
    color: colors.textMuted,
  },
  penguin: { flex: 1, alignItems: "center", justifyContent: "center" },
});
