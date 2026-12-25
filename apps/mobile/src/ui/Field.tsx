import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useInk } from "./ink";
import { fonts, radius, spacing } from "./theme";
import { useShake } from "./useShake";

type FieldProps = Pick<
  TextInputProps,
  | "value"
  | "placeholder"
  | "onChangeText"
  | "keyboardType"
  | "autoCapitalize"
  | "autoComplete"
  | "textContentType"
  | "secureTextEntry"
  | "returnKeyType"
  | "onSubmitEditing"
  | "maxLength"
> & { label: string; error?: string; icon?: keyof typeof ICONS; shakeOn?: unknown };

const ICONS = {
  mail: ["M3 6h18v12H3z", "M3.5 7l8.5 6.5L20.5 7"],
  lock: ["M6 11h12v9H6z", "M8.5 11V8a3.500 3.500 0 0 1 7 0v3"],
  user: [
    "M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8z",
    "M4.500 20c.500-3.500 3.500-5.500 7.500-5.500s7 2 7.500 5.500",
  ],
  eye: [
    "M2 12c2.500-4 6-6 10-6s7.500 2 10 6c-2.500 4-6 6-10 6s-7.500-2-10-6z",
    "M12 9.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z",
  ],
  eyeOff: ["M2 12c2.500-4 6-6 10-6s7.500 2 10 6c-2.500 4-6 6-10 6s-7.500-2-10-6z", "M4 4l16 16"],
} as const;

export function Field({ label, error, icon, shakeOn, secureTextEntry, ...input }: FieldProps) {
  const ink = useInk();
  const [revealed, setRevealed] = useState(false);
  const shakeStyle = useShake(error, shakeOn);
  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: ink.textMuted }]}>{label}</Text>
      <Animated.View
        style={[
          shakeStyle,
          styles.box,
          { backgroundColor: ink.field, borderColor: error ? ink.danger : ink.line },
        ]}
      >
        {icon ? <Icon name={icon} color={ink.textMuted} /> : null}
        <TextInput
          {...input}
          secureTextEntry={secureTextEntry && !revealed}
          accessibilityLabel={label}
          autoCorrect={false}
          placeholderTextColor={ink.textMuted}
          style={[styles.input, { color: ink.text }]}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? "Ocultar senha" : "Mostrar senha"}
            onPress={() => setRevealed((current) => !current)}
            style={styles.reveal}
          >
            <Icon name={revealed ? "eye" : "eyeOff"} color={ink.textMuted} />
          </Pressable>
        ) : null}
      </Animated.View>
      {error ? <Text style={[styles.error, { color: ink.danger }]}>{error}</Text> : null}
    </View>
  );
}

function Icon({ name, color }: { name: keyof typeof ICONS; color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessibilityElementsHidden>
      {ICONS[name].map((d) => (
        <Path
          key={d}
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { fontFamily: fonts.semiBold, fontSize: 14 },
  box: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    minHeight: 50,
    paddingHorizontal: 0,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  reveal: {
    width: 44,
    height: 44,
    marginRight: -12,
    alignItems: "center",
    justifyContent: "center",
  },
  error: { fontFamily: fonts.medium, fontSize: 13 },
});
