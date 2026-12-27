import {
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { radius } from "./theme";

const STEP_HEIGHT = 5;

type StepPressableProps = Omit<PressableProps, "style" | "children"> & {
  stepColor: string;
  style?: StyleProp<ViewStyle>;
  faceStyle: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

export function StepPressable({
  stepColor,
  style,
  faceStyle,
  children,
  ...pressable
}: StepPressableProps) {
  return (
    <Pressable {...pressable} style={[styles.base, style]}>
      {({ pressed }) => (
        <>
          <View style={[styles.step, { backgroundColor: stepColor }]} />
          <View style={[styles.face, faceStyle, pressed && styles.pressed]}>{children}</View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingBottom: STEP_HEIGHT },
  step: { ...StyleSheet.absoluteFill, top: STEP_HEIGHT, borderRadius: radius.md },
  face: { alignItems: "center", justifyContent: "center", borderRadius: radius.md },
  pressed: { transform: [{ translateY: STEP_HEIGHT }] },
});
