import { Pressable, StyleSheet, Text } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors, fonts, spacing } from "./theme";

export const BACK_BUTTON_EDGE = spacing.sm;

export function BackButton({ onPress, label }: { onPress: () => void; label?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ? `Voltar para ${label}` : "Voltar"}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Svg width={24} height={24} viewBox="0 0 24 24">
        <Path
          d="M15 5l-7 7 7 7"
          fill="none"
          stroke={colors.text}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 44,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 2,
    paddingHorizontal: 10,
  },
  label: { fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  pressed: { opacity: 0.6 },
});
