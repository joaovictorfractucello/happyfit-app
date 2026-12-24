import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState, type ReactNode } from "react";
import { StyleSheet, View, useWindowDimensions, type LayoutChangeEvent } from "react-native";
import sea from "../../../assets/auth/sea.jpg";
import { BackButton } from "../../ui/IconButton";
import { Screen } from "../../ui/Screen";
import { colors, spacing } from "../../ui/theme";

export const SEA_COLOR = colors.night;
const SEA = { width: 1440, height: 2580, landTop: 0.395 } as const;
const FORM_LAND_AT = 0.09;
const FORM_STARTS_AT = 0.3;
const BACK_ROW_HEIGHT = 44;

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

export function AuthScreen({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { height } = useWindowDimensions();

  return (
    <Screen backdrop={<SeaBackdrop landAt={FORM_LAND_AT} />}>
      <View style={styles.backRow}>
        {router.canGoBack() ? <BackButton onPress={() => router.back()} /> : null}
      </View>
      <View
        style={[
          styles.form,
          { paddingTop: Math.max(0, height * FORM_STARTS_AT - BACK_ROW_HEIGHT - spacing.xl) },
        ]}
      >
        {children}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: SEA_COLOR },
  backRow: { height: BACK_ROW_HEIGHT, marginLeft: -spacing.sm, marginTop: -spacing.sm },
  form: { flex: 1, gap: spacing.md },
});
