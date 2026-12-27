import { StyleSheet, View } from "react-native";
import { spacing } from "../../ui/theme";
import { Guide } from "./Guide";
import { SpeechBubble } from "./SpeechBubble";

const GUIDE_HEIGHT = 140;

export function GuideTalk({ pose, text }: { pose: "thinking" | "pointing"; text: string }) {
  return (
    <View style={styles.conversation}>
      <Guide pose={pose} height={GUIDE_HEIGHT} />
      <View style={styles.bubble}>
        <SpeechBubble text={text} tail="left" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conversation: { flexDirection: "row", alignItems: "center", gap: spacing.md + 4 },
  bubble: { flex: 1 },
});
