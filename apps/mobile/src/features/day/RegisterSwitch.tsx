import * as Haptics from "expo-haptics";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { Glyph } from "../home/HomeIcons";

const OPTIONS = [
  { mode: "meal", label: "Prato", icon: "cutlery", iconColor: colors.food },
  { mode: "water", label: "Água", icon: "drop", iconColor: colors.water },
  { mode: "sleep", label: "Sono", icon: "moon", iconColor: colors.sleep },
] as const;

const SLIDE = { duration: 180, easing: Easing.out(Easing.cubic) };
const TRACK_PADDING = 5;
const OPTION_HEIGHT = 54;

export type RegisterMode = (typeof OPTIONS)[number]["mode"];

export function isRegisterMode(value: unknown): value is RegisterMode {
  return OPTIONS.some((option) => option.mode === value);
}

function indexOfMode(mode: RegisterMode) {
  return OPTIONS.findIndex((option) => option.mode === mode);
}

type RegisterSwitchProps = { mode: RegisterMode; onChange: (mode: RegisterMode) => void };

export function RegisterSwitchSpace() {
  return <View style={styles.space} />;
}

export function RegisterSwitch({ mode, onChange }: RegisterSwitchProps) {
  const position = useSharedValue(indexOfMode(mode));

  useEffect(() => {
    position.value = withTiming(indexOfMode(mode), SLIDE);
  }, [mode, position]);

  const thumbStyle = useAnimatedStyle(() => ({
    left: `${(position.value * 100) / OPTIONS.length}%`,
  }));

  return (
    <View style={styles.track}>
      <View role="tablist" style={styles.row}>
        <Animated.View style={[styles.thumb, thumbStyle]} />
        {OPTIONS.map((option) => {
          const selected = option.mode === mode;
          return (
            <Pressable
              key={option.mode}
              role="tab"
              accessibilityState={{ selected }}
              onPress={() => {
                if (selected) return;
                void Haptics.selectionAsync();
                onChange(option.mode);
              }}
              style={styles.option}
            >
              <Glyph
                name={option.icon}
                color={selected ? colors.onBrand : option.iconColor}
                size={26}
              />
              <Text style={[styles.label, selected && styles.selectedLabel]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  space: { height: OPTION_HEIGHT + TRACK_PADDING * 2 },
  track: { padding: TRACK_PADDING, borderRadius: radius.pill, backgroundColor: colors.surface },
  row: { flexDirection: "row" },
  thumb: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: `${100 / OPTIONS.length}%`,
    borderRadius: radius.pill,
    backgroundColor: colors.brand,
  },
  option: {
    flex: 1,
    height: OPTION_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  label: { fontFamily: fonts.extraBold, fontSize: 18, color: colors.text },
  selectedLabel: { color: colors.onBrand },
});
