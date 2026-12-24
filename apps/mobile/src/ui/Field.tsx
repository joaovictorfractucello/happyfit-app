import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { useInk } from "./ink";
import { fonts, radius, spacing } from "./theme";

type FieldProps = Pick<
  TextInputProps,
  | "value"
  | "onChangeText"
  | "keyboardType"
  | "autoCapitalize"
  | "autoComplete"
  | "textContentType"
  | "secureTextEntry"
  | "returnKeyType"
  | "onSubmitEditing"
  | "maxLength"
> & { label: string; error?: string };

export function Field({ label, error, ...input }: FieldProps) {
  const ink = useInk();
  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: ink.textMuted }]}>{label}</Text>
      <TextInput
        {...input}
        accessibilityLabel={label}
        autoCorrect={false}
        placeholderTextColor={ink.textMuted}
        style={[
          styles.input,
          {
            backgroundColor: ink.field,
            borderColor: error ? ink.danger : ink.line,
            color: ink.text,
          },
        ]}
      />
      {error ? <Text style={[styles.error, { color: ink.danger }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { fontFamily: fonts.semiBold, fontSize: 14 },
  input: {
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    fontFamily: fonts.medium,
    fontSize: 16,
  },
  error: { fontFamily: fonts.medium, fontSize: 13 },
});
