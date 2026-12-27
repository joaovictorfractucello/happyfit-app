import { Image } from "expo-image";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import floe from "../../../assets/home/floe.jpg";
import { colors, spacing } from "../../ui/theme";
import { TOP_BAR_HEIGHT } from "./HomeHeader";
import { ringSizeFor } from "./LevelRing";

const ART_HEIGHT_OVER_WIDTH = 2560 / 1440;
const FLOE_AT_ART = 0.59;
const FEET_AT_RING = 0.86;

const VEIL = [
  { offset: 0, opacity: 0.05 },
  { offset: 0.6, opacity: 0.05 },
  { offset: 0.72, opacity: 0.55 },
  { offset: 0.86, opacity: 0.9 },
  { offset: 1, opacity: 1 },
];

export function HomeScenery() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const height = width * ART_HEIGHT_OVER_WIDTH;
  const penguinFeet = insets.top + TOP_BAR_HEIGHT + spacing.md + ringSizeFor(width) * FEET_AT_RING;
  const top = penguinFeet - height * FLOE_AT_ART;

  return (
    <View
      style={[styles.scenery, { top, height }]}
      pointerEvents="none"
      accessibilityElementsHidden
    >
      <Image source={floe} style={StyleSheet.absoluteFill} />
      <Svg style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="sceneryVeil" x1="0" y1="0" x2="0" y2="1">
            {VEIL.map(({ offset, opacity }) => (
              <Stop
                key={offset}
                offset={offset}
                stopColor={colors.background}
                stopOpacity={opacity}
              />
            ))}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sceneryVeil)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  scenery: { position: "absolute", left: 0, right: 0 },
});
