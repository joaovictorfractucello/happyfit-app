import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { colors } from "../../ui/theme";
import { Light } from "../hatch/light";
import { Burst } from "../hatch/particles";
import { afterglow, easeOut, ramp } from "../hatch/timeline";

const PARTY_MS = 1100;
const SPARKS = 14;

export function PartyGlow({ size }: { size: number }) {
  const reducedMotion = useReducedMotion();
  const clock = useSharedValue(0);
  const center = { x: size / 2, y: size / 2 };

  useEffect(() => {
    clock.value = withTiming(PARTY_MS, { duration: PARTY_MS, easing: Easing.linear });
  }, [clock]);

  const glowStyle = useAnimatedStyle(() => ({ opacity: afterglow(clock.value, 0, PARTY_MS) }));
  const ringStyle = useAnimatedStyle(() => {
    const spread = ramp(clock.value, 0, 700);
    return { opacity: (1 - spread) ** 1.4, transform: [{ scale: 0.4 + easeOut(spread) * 0.6 }] };
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Light shape="glow" color={colors.level} at={center} width={size * 1.7} style={glowStyle} />
      {reducedMotion ? null : (
        <>
          <Light
            shape="ring"
            color={colors.level}
            at={center}
            width={size * 1.9}
            style={ringStyle}
          />
          <Burst
            kind="spark"
            count={SPARKS}
            center={center}
            reach={size * 0.36}
            startsAt={1}
            clock={clock}
            color={colors.level}
            light={colors.level}
          />
        </>
      )}
    </View>
  );
}
