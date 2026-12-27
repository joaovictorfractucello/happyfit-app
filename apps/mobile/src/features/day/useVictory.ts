import { useEffect, useRef } from "react";
import {
  Easing,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { VICTORY } from "./victory-moment";

const RELEASE_SPRING = { mass: 1, damping: 12, stiffness: 117 };
const CLOSE_MS = 150;

export function useVictory(full: boolean) {
  const reducedMotion = useReducedMotion();
  const release = useSharedValue(full ? 1 : 0);
  const moment = useSharedValue<number>(full ? VICTORY.end : 0);
  const wasFull = useRef(full);

  useEffect(() => {
    if (wasFull.current === full) return;
    wasFull.current = full;
    if (reducedMotion) {
      release.value = full ? 1 : 0;
      moment.value = full ? VICTORY.end : 0;
      return;
    }
    if (!full) {
      moment.value = VICTORY.end;
      release.value = withSpring(0, RELEASE_SPRING);
      return;
    }
    moment.value = 0;
    moment.value = withTiming(VICTORY.end, {
      duration: VICTORY.end * 1000,
      easing: Easing.linear,
    });
    release.value = withSequence(
      withTiming(0, { duration: CLOSE_MS }),
      withDelay(VICTORY.burst * 1000 - CLOSE_MS, withSpring(1, RELEASE_SPRING)),
    );
  }, [full, reducedMotion, release, moment]);

  return { release, moment };
}
