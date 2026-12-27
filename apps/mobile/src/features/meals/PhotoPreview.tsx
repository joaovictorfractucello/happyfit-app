import { MAX_DESCRIPTION_LENGTH } from "@happyfit/shared";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn, useAnimatedStyle } from "react-native-reanimated";
import { TextLink } from "../../ui/TextLink";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { useKeyboardHeight } from "../../ui/useKeyboardHeight";
import { CaptureIcon } from "./CaptureIcon";
import type { MealPhoto } from "./photo";
import { scrim } from "./scrim";

type PhotoPreviewProps = {
  photo: MealPhoto;
  description: string;
  problem: string | null;
  onDescribe: (text: string) => void;
  onAnalyze: () => void;
  onRetake: () => void;
  onLabel: () => void;
};

export function PhotoPreview({
  photo,
  description,
  problem,
  onDescribe,
  onAnalyze,
  onRetake,
  onLabel,
}: PhotoPreviewProps) {
  const keyboardHeight = useKeyboardHeight();
  const insets = useSafeAreaInsets();
  const aboveKeyboard = useAnimatedStyle(() => ({
    paddingBottom: Math.max(keyboardHeight.value - insets.bottom, 0),
  }));

  return (
    <Animated.View entering={FadeIn.duration(200)} style={[styles.root, aboveKeyboard]}>
      <Image
        source={photo.uri}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        accessibilityLabel="Foto do prato"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tirar outra foto"
        onPress={onRetake}
        style={({ pressed }) => [
          styles.close,
          { marginTop: insets.top + spacing.sm },
          pressed && styles.pressed,
        ]}
      >
        <CaptureIcon name="close" size={24} color={colors.text} />
      </Pressable>

      <View style={[styles.bottom, scrim]}>
        {problem ? (
          <>
            <Text style={styles.problem} accessibilityLiveRegion="polite">
              {problem}
            </Text>
            <TextLink label="Tenho o rótulo" onPress={onLabel} />
          </>
        ) : null}
        <Text style={styles.label}>Algo que a foto não mostra? (opcional)</Text>
        <View style={styles.composer}>
          <TextInput
            value={description}
            onChangeText={onDescribe}
            accessibilityLabel="Algo que a foto não mostra? (opcional)"
            placeholder="Ex.: frito no azeite"
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={MAX_DESCRIPTION_LENGTH}
            style={styles.input}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Analisar"
            onPress={onAnalyze}
            style={({ pressed }) => [styles.send, pressed && styles.pressed]}
          >
            <CaptureIcon name="send" size={26} color={colors.onBrand} />
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "space-between", backgroundColor: colors.night },
  close: {
    width: 48,
    height: 48,
    marginLeft: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  bottom: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg - 4,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  label: { fontFamily: fonts.semiBold, fontSize: 15, color: colors.text },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
    padding: 6,
    borderRadius: 30,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    paddingHorizontal: 14,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.text,
  },
  send: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.food,
  },
  problem: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    textAlign: "center",
    color: colors.danger,
  },
  pressed: { transform: [{ scale: 0.95 }] },
});
