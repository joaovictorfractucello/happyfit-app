import { useEffect } from "react";
import {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const OFFSETS = [-9, 8, -6, 4, -2, 0];
const STEP_MS = 50;

export function useShake(error: string | undefined, attempt: unknown) {
  const offset = useSharedValue(0);

  useEffect(() => {
    if (!error) return;
    const [first = 0, ...rest] = OFFSETS.map((x) => withTiming(x, { duration: STEP_MS }));
    offset.value = withSequence(first, ...rest);
  }, [error, attempt, offset]);

  return useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));
}
