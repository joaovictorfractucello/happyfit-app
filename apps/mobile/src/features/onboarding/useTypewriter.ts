import { useEffect, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";

const START_MS = 120;
const TICK_MS = 20;
const LETTERS_PER_TICK = 2;

export function useTypewriter(content: string) {
  const reducedMotion = useReducedMotion();
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (reducedMotion || typed >= content.length) return;
    const timer = setTimeout(
      () => setTyped(typed + LETTERS_PER_TICK),
      typed === 0 ? START_MS : TICK_MS,
    );
    return () => clearTimeout(timer);
  }, [content, typed, reducedMotion]);

  return {
    typed: reducedMotion ? content.length : typed,
    finish: () => setTyped(content.length),
  };
}
