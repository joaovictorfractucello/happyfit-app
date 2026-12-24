import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import paw from "../../assets/brand/paw.png";
import { fonts } from "./theme";

const PAW_ASPECT_RATIO = 320 / 384;
const logoProportions = (size: number) => ({
  pawHeight: size * 1.25,
  gap: size * 0.26,
});

export function Logo({ size = 34, color = "#FFFFFF" }: { size?: number; color?: string }) {
  const { pawHeight, gap } = logoProportions(size);
  return (
    <View
      style={[styles.row, { gap }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="HappyFit"
    >
      <Image
        source={paw}
        tintColor={color}
        style={{ height: pawHeight, width: pawHeight * PAW_ASPECT_RATIO }}
      />
      <Text style={[styles.wordmark, { fontSize: size, color }]}>HappyFit</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  wordmark: { fontFamily: fonts.logo },
});
