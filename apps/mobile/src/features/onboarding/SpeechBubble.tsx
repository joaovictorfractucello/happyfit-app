import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { useTypewriter } from "./useTypewriter";

const TAIL_SIZE = 16;
const BORDER = 2;

type SpeechBubbleProps = { text: string; tail: "left" | "bottom" };

export function SpeechBubble({ text, tail }: SpeechBubbleProps) {
  const centered = tail === "bottom";
  return (
    <View style={styles.bubble}>
      <View style={[styles.tailSlot, centered ? styles.slotBottom : styles.slotLeft]}>
        <View style={[styles.tail, centered ? styles.tailBottom : styles.tailLeft]} />
      </View>
      <TypedSpeech key={text} text={text} centered={centered} />
    </View>
  );
}

function TypedSpeech({ text, centered }: { text: string; centered: boolean }) {
  const { typed, finish } = useTypewriter(text);
  return (
    <Pressable accessibilityLabel={text} accessibilityLiveRegion="polite" onPress={finish}>
      <Text style={[styles.text, centered && styles.centered]}>
        {text.slice(0, typed)}
        <Text style={styles.untyped}>{text.slice(typed)}</Text>
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bubble: {
    padding: spacing.md,
    borderRadius: radius.md + 4,
    borderWidth: BORDER,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  tailSlot: { ...StyleSheet.absoluteFill },
  slotLeft: { justifyContent: "center", alignItems: "flex-start" },
  slotBottom: { justifyContent: "flex-end", alignItems: "center" },
  tail: {
    width: TAIL_SIZE,
    height: TAIL_SIZE,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    transform: [{ rotate: "45deg" }],
  },
  tailLeft: {
    marginLeft: -TAIL_SIZE / 2 - BORDER / 2,
    borderLeftWidth: BORDER,
    borderBottomWidth: BORDER,
  },
  tailBottom: {
    marginBottom: -TAIL_SIZE / 2 - BORDER / 2,
    borderRightWidth: BORDER,
    borderBottomWidth: BORDER,
  },
  text: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 25, color: colors.text },
  centered: { textAlign: "center" },
  // No Android o React Native ignora "transparent" em texto aninhado; a cor do balão esconde.
  untyped: { color: colors.surface },
});
