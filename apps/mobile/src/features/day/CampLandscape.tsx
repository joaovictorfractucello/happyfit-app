import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import landscapeArt from "../../../assets/food/camp.jpg";
import { colors } from "../../ui/theme";
import type { CampLayout } from "./camp-layout";

type LandscapeProps = { layout: CampLayout; onImageLoad: () => void };

export function Landscape({ layout, onImageLoad }: LandscapeProps) {
  return (
    <View style={[styles.landscape, layout.landscape]}>
      <Image source={landscapeArt} style={StyleSheet.absoluteFill} onLoadEnd={onImageLoad} />
    </View>
  );
}

export function Ground({ layout }: { layout: CampLayout }) {
  return <View style={[styles.ground, { top: layout.floor - 20 }]} />;
}

const styles = StyleSheet.create({
  landscape: { position: "absolute" },
  ground: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    experimental_backgroundImage: `linear-gradient(to bottom, ${colors.background}00 0px, ${colors.background}D9 54px, ${colors.background} 84px)`,
  },
});
