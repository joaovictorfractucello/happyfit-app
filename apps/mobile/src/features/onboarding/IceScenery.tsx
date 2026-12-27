import { Image } from "expo-image";
import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import ice from "../../../assets/onboarding/gelo.jpg";
import { colors } from "../../ui/theme";

const ART = { width: 1440, height: 2560, feetAt: 0.87 } as const;
const FADE_MS = 500;

export type SceneSize = { width: number; height: number };

export function IceScenery({ screen, feetY }: { screen: SceneSize; feetY: number }) {
  const scale = Math.max(screen.width / ART.width, feetY / (ART.height * ART.feetAt));
  const width = ART.width * scale;
  const height = ART.height * scale;
  const top = feetY - height * ART.feetAt;
  const reveal = useSharedValue(0);
  const revealStyle = useAnimatedStyle(() => ({ opacity: reveal.value }));

  function fadeIn() {
    reveal.value = withTiming(1, { duration: FADE_MS });
  }

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, revealStyle]}
      pointerEvents="none"
      accessibilityElementsHidden
    >
      <Image
        source={ice}
        style={{ position: "absolute", left: (screen.width - width) / 2, top, width, height }}
        contentFit="fill"
        onDisplay={fadeIn}
      />
      <Svg style={[styles.veil, { top: feetY, height: top + height - feetY + 1 }]}>
        <Defs>
          <LinearGradient id="iceVeil" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.background} stopOpacity={0} />
            <Stop offset="1" stopColor={colors.background} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#iceVeil)" />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ veil: { position: "absolute", left: 0, right: 0 } });
