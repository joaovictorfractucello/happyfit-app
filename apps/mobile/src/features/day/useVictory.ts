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

type VictoryOptions = { alreadySeen?: boolean; startAt?: number };

export function useVictory(
  full: boolean,
  { alreadySeen = full, startAt = 0 }: VictoryOptions = {},
) {
  const reducedMotion = useReducedMotion();
  const release = useSharedValue(alreadySeen ? 1 : 0);
  const moment = useSharedValue<number>(alreadySeen ? VICTORY.end : startAt);
  const wasFull = useRef(alreadySeen);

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
    moment.value = startAt;
    moment.value = withTiming(VICTORY.end, {
      duration: (VICTORY.end - startAt) * 1000,
      easing: Easing.linear,
    });
    release.value = withSequence(
      withTiming(0, { duration: CLOSE_MS }),
      withDelay((VICTORY.burst - startAt) * 1000 - CLOSE_MS, withSpring(1, RELEASE_SPRING)),
    );
  }, [full, startAt, reducedMotion, release, moment]);

  return { release, moment };
}
