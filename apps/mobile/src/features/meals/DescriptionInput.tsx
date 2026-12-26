import { MAX_DESCRIPTION_LENGTH } from "@happyfit/shared";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useInk } from "../../ui/ink";
import { fonts, radius, spacing } from "../../ui/theme";

type DescriptionInputProps = {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
};

export function DescriptionInput({ label, ...input }: DescriptionInputProps) {
  const ink = useInk();
  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: ink.textMuted }]}>{label}</Text>
      <TextInput
        {...input}
        accessibilityLabel={label}
        multiline
        maxLength={MAX_DESCRIPTION_LENGTH}
        placeholderTextColor={ink.textMuted}
        style={[
          styles.input,
          { color: ink.text, backgroundColor: ink.field, borderColor: ink.line },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { fontFamily: fonts.semiBold, fontSize: 14 },
  input: {
    minHeight: 76,
    maxHeight: 140,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    fontFamily: fonts.regular,
    fontSize: 16,
    textAlignVertical: "top",
  },
});
