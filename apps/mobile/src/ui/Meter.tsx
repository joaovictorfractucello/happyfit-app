import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { colors } from "./theme";

type MeterProps = {
  progress: number;
  color: string;
  height?: number;
  zone?: readonly [number, number];
  mark?: number;
};

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

export function Meter({ progress, color, height = 8, zone, mark }: MeterProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.value = withTiming(clamp(progress), { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [fill, progress]);

  const fillStyle = useAnimatedStyle(() => ({ width: fill.value * trackWidth }));
  const rounded = { height, borderRadius: height / 2 };

  return (
    <View
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
      style={[styles.track, rounded]}
    >
      {zone ? (
        <View
          style={[
            styles.zone,
            {
              left: `${zone[0] * 100}%`,
              width: `${(zone[1] - zone[0]) * 100}%`,
              backgroundColor: color,
            },
          ]}
        />
      ) : null}
      <Animated.View style={[styles.fill, rounded, { backgroundColor: color }, fillStyle]} />
      {mark === undefined ? null : <View style={[styles.mark, { left: `${mark * 100}%` }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: "100%", backgroundColor: colors.line, overflow: "hidden" },
  zone: { position: "absolute", top: 0, bottom: 0, opacity: 0.25 },
  fill: { position: "absolute", left: 0, top: 0 },
  mark: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2,
    marginLeft: -1,
    backgroundColor: colors.background,
  },
});
