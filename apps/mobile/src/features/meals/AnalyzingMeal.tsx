import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { TextLink } from "../../ui/TextLink";
import { colors, fonts, spacing } from "../../ui/theme";
import type { MealPhoto } from "./photo";

const SWEEP_MS = 1600;
const BEAM_WIDTH = 160;

type AnalyzingMealProps = {
  photo: MealPhoto | null;
  description: string;
  onCancel: () => void;
};

export function AnalyzingMeal({ photo, description, onCancel }: AnalyzingMealProps) {
  return (
    <Animated.View entering={FadeIn.duration(200)} style={styles.root}>
      <View
        style={styles.plate}
        accessible
        accessibilityLabel="Analisando o prato"
        accessibilityLiveRegion="polite"
      >
        {photo ? (
          <Image source={photo.uri} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <Text style={styles.quote} numberOfLines={8}>
            {description}
          </Text>
        )}
        <LightBeam />
      </View>
      <TextLink label="Cancelar" onPress={onCancel} />
    </Animated.View>
  );
}

function LightBeam() {
  const reducedMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const sweep = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    sweep.value = withRepeat(
      withTiming(1, { duration: SWEEP_MS, easing: Easing.inOut(Easing.quad) }),
      -1,
    );
  }, [reducedMotion, sweep]);

  const beamStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -BEAM_WIDTH + sweep.value * (width + BEAM_WIDTH) }],
  }));

  if (reducedMotion) return <ActivityIndicator style={StyleSheet.absoluteFill} color="#FFFFFF" />;
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <Animated.View style={[styles.beam, beamStyle]}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
              <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.45} />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#beam)" />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: spacing.sm, paddingBottom: spacing.sm },
  plate: {
    flex: 1,
    overflow: "hidden",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  quote: {
    padding: spacing.lg,
    fontFamily: fonts.semiBold,
    fontSize: 20,
    lineHeight: 30,
    textAlign: "center",
    color: colors.text,
  },
  beam: { position: "absolute", top: 0, bottom: 0, left: 0, width: BEAM_WIDTH },
});
