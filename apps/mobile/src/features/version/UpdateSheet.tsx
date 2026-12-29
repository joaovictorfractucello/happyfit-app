import { Pressable, StyleSheet, Text, View } from "react-native";
import { BottomSheet } from "../../ui/BottomSheet";
import { useInk } from "../../ui/ink";
import { fonts, spacing } from "../../ui/theme";
import { Guide } from "../onboarding/Guide";
import { StepButton } from "../onboarding/StepButton";
import { openDownload } from "./open-download";

type UpdateSheetProps = { open: boolean; onClose: () => void };

export function UpdateSheet({ open, onClose }: UpdateSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose}>
      <Offer onClose={onClose} />
    </BottomSheet>
  );
}

function Offer({ onClose }: { onClose: () => void }) {
  const ink = useInk();
  return (
    <View style={styles.offer}>
      <View style={styles.penguin}>
        <Guide pose="waving" height={230} />
      </View>
      <Text accessibilityRole="header" style={[styles.title, { color: ink.text }]}>
        Tem versão nova!
      </Text>
      <Text style={[styles.text, { color: ink.textMuted }]}>
        Baixe para ficar em dia. Seus registros continuam salvos.
      </Text>
      <StepButton label="Baixar agora" onPress={openDownload} />
      <Pressable accessibilityRole="button" onPress={onClose} style={styles.later}>
        <Text style={[styles.laterLabel, { color: ink.accent }]}>Depois</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  offer: { gap: spacing.md },
  penguin: { alignItems: "center" },
  title: { fontFamily: fonts.extraBold, fontSize: 30, textAlign: "center" },
  text: { fontFamily: fonts.semiBold, fontSize: 18, lineHeight: 26, textAlign: "center" },
  later: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  laterLabel: { fontFamily: fonts.bold, fontSize: 18 },
});
