import * as Haptics from "expo-haptics";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius, spacing } from "../../ui/theme";

const STEP_HEIGHT = 5;
const STEP_COLOR = "#4F8BAC";

type StepButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export function StepButton({ label, onPress, loading, disabled }: StepButtonProps) {
  function press() {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={press}
      style={styles.base}
    >
      {({ pressed }) => (
        <>
          {disabled ? null : <View style={styles.step} />}
          <View
            style={[styles.face, disabled && styles.disabledFace, pressed && styles.pressedFace]}
          >
            {loading ? (
              <ActivityIndicator color={colors.onBrand} />
            ) : (
              <Text style={[styles.label, disabled && styles.disabledLabel]}>{label}</Text>
            )}
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingBottom: STEP_HEIGHT },
  step: {
    ...StyleSheet.absoluteFill,
    top: STEP_HEIGHT,
    borderRadius: radius.md,
    backgroundColor: STEP_COLOR,
  },
  face: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.brand,
  },
  pressedFace: { transform: [{ translateY: STEP_HEIGHT }] },
  disabledFace: { backgroundColor: colors.raise },
  label: { fontFamily: fonts.extraBold, fontSize: 18, color: colors.onBrand },
  disabledLabel: { color: colors.textMuted },
});
