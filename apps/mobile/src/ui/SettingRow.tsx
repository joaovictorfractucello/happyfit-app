import { Pressable, StyleSheet, Text, View } from "react-native";
import { Stroke } from "../features/home/HomeIcons";
import { colors, fonts, spacing } from "./theme";
import { Toggle } from "./Toggle";

type SettingRowProps = {
  label: string;
  description?: string;
  value?: string;
  danger?: boolean;
  busy?: boolean;
  checked?: boolean;
  onPress?: () => void;
};

export function SettingRow({
  label,
  description,
  value,
  danger,
  busy,
  checked,
  onPress,
}: SettingRowProps) {
  const tint = danger ? colors.danger : colors.text;
  const isSwitch = checked !== undefined;
  const pressRole = isSwitch ? "switch" : "button";
  return (
    <Pressable
      accessibilityRole={onPress ? pressRole : "text"}
      accessibilityState={{ busy, checked }}
      disabled={!onPress || busy}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, busy && styles.busy]}
    >
      <View style={styles.text}>
        <Text style={[styles.label, { color: tint }]}>{label}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      {value ? <Text style={styles.value}>{value}</Text> : null}
      {isSwitch ? <Toggle on={checked} /> : null}
      {onPress && !isSwitch ? (
        <Stroke name="next" color={danger ? colors.danger : colors.textMuted} size={22} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  text: { flex: 1, gap: 3 },
  label: { fontFamily: fonts.bold, fontSize: 18, letterSpacing: -0.3 },
  description: {
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textMuted,
  },
  value: {
    fontFamily: fonts.medium,
    fontSize: 18,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  pressed: { opacity: 0.6 },
  busy: { opacity: 0.5 },
});
