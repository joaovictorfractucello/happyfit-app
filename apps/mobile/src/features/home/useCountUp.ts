import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";

const USUAL_DURATION_MS = 700;

export function useCountUp(target: number, durationMs = USUAL_DURATION_MS): number {
  const reducedMotion = useReducedMotion();
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);

  useEffect(() => {
    const from = shownRef.current;
    if (reducedMotion || from === target) {
      shownRef.current = target;
      setShown(target);
      return;
    }
    const start = Date.now();
    let frame = requestAnimationFrame(function step() {
      const progress = Math.min(1, (Date.now() - start) / durationMs);
      const value = from + (target - from) * (1 - (1 - progress) ** 3);
      shownRef.current = value;
      setShown(value);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [durationMs, reducedMotion, target]);

  return shown;
}
