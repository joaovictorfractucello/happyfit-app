import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn, useAnimatedStyle } from "react-native-reanimated";
import { Button } from "../../ui/Button";
import { colors, spacing } from "../../ui/theme";
import { useKeyboardHeight } from "../../ui/useKeyboardHeight";
import { FormError } from "../auth/AuthHeader";
import { DescriptionInput } from "./DescriptionInput";
import type { MealPhoto } from "./photo";

type PhotoPreviewProps = {
  photo: MealPhoto;
  description: string;
  problem: string | null;
  onDescribe: (text: string) => void;
  onAnalyze: () => void;
  onRetake: () => void;
  onTypeValues: () => void;
};

export function PhotoPreview({
  photo,
  description,
  problem,
  onDescribe,
  onAnalyze,
  onRetake,
  onTypeValues,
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
        style={styles.photo}
        contentFit="cover"
        accessibilityLabel="Foto do prato"
      />
      <DescriptionInput
        label="Algo que a foto não mostra? (opcional)"
        placeholder="Ex.: frito no azeite, 160 g de carne"
        value={description}
        onChangeText={onDescribe}
      />
      <FormError message={problem} />
      <View>
        <Button label="Analisar" onPress={onAnalyze} />
        <View style={styles.secondary}>
          <Button label="Tirar outra" variant="ghost" onPress={onRetake} />
          {problem ? (
            <Button label="Digitar os valores" variant="ghost" onPress={onTypeValues} />
          ) : null}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: spacing.md },
  photo: { flex: 1, minHeight: 80, borderRadius: 28, backgroundColor: colors.surface },
  secondary: { flexDirection: "row", justifyContent: "center" },
});
