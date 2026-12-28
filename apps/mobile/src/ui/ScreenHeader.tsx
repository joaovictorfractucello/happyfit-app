import { StyleSheet, Text, View } from "react-native";
import { BACK_BUTTON_EDGE, BackButton } from "./IconButton";
import { colors, fonts, spacing } from "./theme";

type ScreenHeaderProps = {
  title: string;
  eyebrow?: string;
  back?: { label: string; onPress: () => void };
};

export function ScreenHeader({ title, eyebrow, back }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      {back ? (
        <View style={styles.back}>
          <BackButton label={back.label} onPress={back.onPress} />
        </View>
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
  back: { marginTop: BACK_BUTTON_EDGE - spacing.md, marginLeft: BACK_BUTTON_EDGE - spacing.lg - 4 },
  eyebrow: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  title: { fontFamily: fonts.extraBold, fontSize: 28, color: colors.text, letterSpacing: -0.8 },
});
