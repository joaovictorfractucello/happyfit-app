import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Easing, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { colors } from "../../ui/theme";
import { Burst } from "../hatch/particles";

const BURST_DURATION_MS = 1500;
const SPARK_COUNT = 18;
const REACH = 90;

export function Celebration() {
  const reducedMotion = useReducedMotion();
  const clock = useSharedValue(0);

  useEffect(() => {
    clock.value = withTiming(BURST_DURATION_MS, {
      duration: BURST_DURATION_MS,
      easing: Easing.linear,
    });
  }, [clock]);

  if (reducedMotion) return null;
  return (
    <View style={styles.center} pointerEvents="none">
      <Burst
        kind="spark"
        count={SPARK_COUNT}
        center={{ x: 0, y: 0 }}
        reach={REACH}
        startsAt={450}
        clock={clock}
        color={colors.brand}
        light={colors.carbs}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { position: "absolute", left: "50%", top: "50%", width: 0, height: 0 },
});
