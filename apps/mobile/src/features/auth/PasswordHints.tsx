import { checkPasswordRules, type PasswordRule } from "@happyfit/shared";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { useInk } from "../../ui/ink";
import { fonts, spacing } from "../../ui/theme";

const HINTS: { rule: PasswordRule; label: string }[] = [
  { rule: "longEnough", label: "Pelo menos 8 caracteres" },
  { rule: "hasUppercase", label: "Uma letra maiúscula" },
  { rule: "hasNumber", label: "Um número" },
];

type PasswordHintsProps = { password: string; highlightMissing: boolean };

export function PasswordHints({ password, highlightMissing }: PasswordHintsProps) {
  if (!password) return null;
  const rules = checkPasswordRules(password);
  return (
    <Animated.View entering={FadeIn.duration(180)} style={styles.list}>
      {HINTS.map(({ rule, label }) => (
        <Hint key={rule} label={label} met={rules[rule]} highlightMissing={highlightMissing} />
      ))}
    </Animated.View>
  );
}

type HintProps = { label: string; met: boolean; highlightMissing: boolean };

function Hint({ label, met, highlightMissing }: HintProps) {
  const ink = useInk();
  const missingColor = highlightMissing ? ink.danger : ink.textMuted;
  const color = met ? ink.success : missingColor;
  return (
    <View accessible accessibilityLabel={`${met ? "Feito" : "Falta"}: ${label}`} style={styles.row}>
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Circle cx={12} cy={12} r={9} fill="none" stroke={color} strokeWidth={2} />
        {met ? (
          <Path
            d="M8 12.500l2.700 2.700L16 9.500"
            fill="none"
            stroke={color}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
      </Svg>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.xs, paddingLeft: spacing.xs },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  label: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22 },
});
