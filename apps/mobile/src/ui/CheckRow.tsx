import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useInk } from "./ink";
import { fonts, spacing } from "./theme";
import { useShake } from "./useShake";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const BOX_SIZE = 22;
const BORDER = 1.5;
const CHECK_PATH = "M5.5 11.5l3.8 3.8 7.2-8";
const CHECK_LENGTH = 17;
const TOGGLE_MS = 180;

type CheckRowProps = {
  label: string;
  checked: boolean;
  onToggle: () => void;
  error?: string;
  shakeOn?: unknown;
};

export function CheckRow({ label, checked, onToggle, error, shakeOn }: CheckRowProps) {
  const ink = useInk();
  const shakeStyle = useShake(error, shakeOn);
  const idleBorder = error ? ink.danger : ink.control;
  const progress = useSharedValue(checked ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(checked ? 1 : 0, { duration: TOGGLE_MS });
  }, [checked, progress]);

  const fillStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.7 + 0.3 * progress.value }],
  }));
  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - progress.value),
  }));

  return (
    <Animated.View style={shakeStyle}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        onPress={onToggle}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <View style={[styles.box, { borderColor: checked ? ink.action : idleBorder }]}>
          <Animated.View style={[styles.fill, { backgroundColor: ink.action }, fillStyle]}>
            <Svg width={BOX_SIZE} height={BOX_SIZE} viewBox={`0 0 ${BOX_SIZE} ${BOX_SIZE}`}>
              <AnimatedPath
                d={CHECK_PATH}
                fill="none"
                stroke={ink.onAction}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={[CHECK_LENGTH, CHECK_LENGTH]}
                animatedProps={checkProps}
              />
            </Svg>
          </Animated.View>
        </View>
        <Text style={[styles.label, { color: ink.text }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm + 2, paddingVertical: 11 },
  pressed: { opacity: 0.6 },
  box: { width: BOX_SIZE, height: BOX_SIZE, borderRadius: 7, borderWidth: BORDER },
  fill: {
    position: "absolute",
    top: -BORDER,
    left: -BORDER,
    width: BOX_SIZE,
    height: BOX_SIZE,
    borderRadius: 7,
  },
  label: { flex: 1, fontFamily: fonts.medium, fontSize: 14, lineHeight: BOX_SIZE },
});
