import { useIsFocused, useRouter } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { useAccount } from "../auth/account";
import { useLevels } from "../day/day-api";
import { markLevelCelebrated, readCelebratedLevel } from "./celebrated-level";

// Lets a victory that starts in the same update take the screen first.
const SETTLE_MS = 350;

export function useLevelUp(free: boolean) {
  const router = useRouter();
  const focused = useIsFocused();
  const { data: account } = useAccount();
  const { data: levels } = useLevels();
  const userId = account?.id;
  const level = levels?.level;
  const offeredLevel = useRef(0);

  const openLevelUp = useCallback(() => {
    if (!userId || !level || offeredLevel.current >= level) return false;
    const celebrated = readCelebratedLevel(userId);
    if (!celebrated || celebrated >= level) return false;
    offeredLevel.current = level;
    router.push("/level-up");
    return true;
  }, [level, router, userId]);

  useEffect(() => {
    if (userId && level && !readCelebratedLevel(userId)) markLevelCelebrated(userId, level);
  }, [level, userId]);

  useEffect(() => {
    if (!free || !focused) return;
    const timer = setTimeout(openLevelUp, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [free, focused, openLevelUp]);

  return openLevelUp;
}
