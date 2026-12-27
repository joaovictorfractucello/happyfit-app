import { MAX_DESCRIPTION_LENGTH } from "@happyfit/shared";
import { StyleSheet, TextInput } from "react-native";
import { useInk } from "../../ui/ink";
import { fonts } from "../../ui/theme";

type DescriptionInputProps = {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
};

export function DescriptionInput({ label, ...input }: DescriptionInputProps) {
  const ink = useInk();
  return (
    <TextInput
      {...input}
      accessibilityLabel={label}
      multiline
      maxLength={MAX_DESCRIPTION_LENGTH}
      placeholderTextColor={ink.textMuted}
      style={[styles.input, { color: ink.text, borderBottomColor: ink.line }]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 48,
    maxHeight: 120,
    paddingHorizontal: 2,
    paddingVertical: 8,
    borderBottomWidth: 1,
    fontFamily: fonts.medium,
    fontSize: 18,
    textAlignVertical: "top",
  },
});
