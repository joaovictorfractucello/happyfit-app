import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { fonts } from "./theme";

export const LOGO_SIZE = 34;
export const SYMBOL_VIEW_BOX = "25 50 209 184";
export const SYMBOL_ASPECT_RATIO = 209 / 184;
export const SYMBOL_PATHS = [
  "M40 196C28 198 25 192 33 184L126 73C143 52 172 46 192 62L224 78Q232 84 222 85L190 87C176 82 164 88 158 101C134 146 100 180 40 196Z",
  "M84 232Q72 232 81 221L146 143C154 133 164 128 174 128C192 128 201 147 189 162L145 215C135 227 124 232 110 232Z",
];
export const logoProportions = (size: number) => ({
  symbolHeight: size * 1.25,
  gap: size * 0.26,
});

export function Logo({ size = LOGO_SIZE, color = "#FFFFFF" }: { size?: number; color?: string }) {
  const { symbolHeight, gap } = logoProportions(size);
  return (
    <View
      style={[styles.row, { gap }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="HappyFit"
    >
      <Svg
        height={symbolHeight}
        width={symbolHeight * SYMBOL_ASPECT_RATIO}
        viewBox={SYMBOL_VIEW_BOX}
      >
        {SYMBOL_PATHS.map((path) => (
          <Path key={path} d={path} fill={color} />
        ))}
      </Svg>
      <Text style={[styles.wordmark, { fontSize: size, color }]}>HappyFit</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  wordmark: { fontFamily: fonts.logo },
});
