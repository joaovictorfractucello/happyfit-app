import type { LevelSummary } from "@happyfit/shared";
import { useIsFocused } from "expo-router";
import { useEffect, useState } from "react";
import { encoreAfter, vibrate } from "../../ui/vibrate";

const RING_CLOSES_MS = 950;
const CHEER = [{ at: 0, ms: 60 }, encoreAfter(0)];

// Holds the old level until this screen is seen, so the ring closes in front of the person.
export function useLevelParty(levels: LevelSummary | undefined) {
  const focused = useIsFocused();
  const [shown, setShown] = useState(levels);
  const [parties, setParties] = useState(0);
  const leveledUp = Boolean(shown && levels && levels.level > shown.level);
  if (levels && levels !== shown && !leveledUp) setShown(levels);
  const closing = leveledUp && focused;

  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => {
      setShown(levels);
      setParties((count) => count + 1);
      vibrate(CHEER);
    }, RING_CLOSES_MS);
    return () => clearTimeout(timer);
  }, [closing, levels]);

  return { shown, closing, parties };
}
