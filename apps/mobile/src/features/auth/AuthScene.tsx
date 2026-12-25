import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import sea from "../../../assets/auth/sea.jpg";
import { colors } from "../../ui/theme";

export const SEA_COLOR = colors.night;
const SEA = { width: 1440, height: 2580, landTop: 0.395 } as const;

export function SeaBackdrop({ landAt }: { landAt?: number }) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  function measure(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  }

  return (
    <View style={styles.backdrop} onLayout={measure} pointerEvents="none">
      {size ? <Image source={sea} style={placeSea(size, landAt)} contentFit="fill" /> : null}
    </View>
  );
}

function placeSea(screen: { width: number; height: number }, landAt?: number) {
  const fillsScreen = landAt === undefined;
  const scale = fillsScreen
    ? Math.max(screen.width / SEA.width, screen.height / SEA.height)
    : screen.width / SEA.width;
  const width = SEA.width * scale;
  const height = SEA.height * scale;
  const top = fillsScreen ? screen.height - height : screen.height * landAt - height * SEA.landTop;
  return { position: "absolute", left: (screen.width - width) / 2, top, width, height } as const;
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: SEA_COLOR },
});
