import { evolutionBetween } from "@happyfit/shared";
import { Redirect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { useAccount } from "../../src/features/auth/account";
import { useLevels } from "../../src/features/day/day-api";
import {
  markLevelCelebrated,
  readCelebratedLevel,
} from "../../src/features/level-up/celebrated-level";
import { LevelUp } from "../../src/features/level-up/LevelUp";
import { PenguinEvolution } from "../../src/features/level-up/PenguinEvolution";

export default function LevelUpScreen() {
  const router = useRouter();
  const { data: account } = useAccount();
  const { data: currentLevels } = useLevels();
  const userId = account?.id;
  // Frozen on arrival, so a refresh underneath cannot change the celebration.
  const [levels] = useState(currentLevels);
  const [fromLevel] = useState(() => userId && readCelebratedLevel(userId));
  const [evolving, setEvolving] = useState(false);

  const evolution = levels && fromLevel ? evolutionBetween(fromLevel, levels.level) : null;

  const finish = useCallback(() => {
    if (userId && levels) markLevelCelebrated(userId, levels.level);
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [levels, router, userId]);

  const leaveLevel = useCallback(() => {
    if (evolution) setEvolving(true);
    else finish();
  }, [evolution, finish]);

  if (!levels || !fromLevel || levels.level <= fromLevel) return <Redirect href="/" />;
  if (evolving && evolution) return <PenguinEvolution evolution={evolution} onLeave={finish} />;
  return <LevelUp fromLevel={fromLevel} levels={levels} onLeave={leaveLevel} />;
}
