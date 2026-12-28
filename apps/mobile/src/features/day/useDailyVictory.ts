import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useAccount } from "../auth/account";
import { dayQueryKey, type Day } from "./day-api";
import { awaitsVictory, markVictorySeen, type VictoryPillar } from "./victory-seen";

export function useDailyVictory(date: string, day: Day | undefined, onScreen?: VictoryPillar) {
  const queryClient = useQueryClient();
  const { data: account } = useAccount();
  const [celebrating, setCelebrating] = useState<VictoryPillar>();

  useEffect(() => {
    if (celebrating || !account || !onScreen || day?.date !== date) return;
    if (!awaitsVictory(account.id, onScreen, day)) return;
    // Without the mark it would reopen right after being closed.
    if (markVictorySeen(account.id, onScreen, date)) setCelebrating(onScreen);
  }, [account, celebrating, date, day, onScreen]);

  // Read from the cache right after saving, before this screen renders the new day.
  function isAboutToCelebrate(pillar: VictoryPillar) {
    const saved = queryClient.getQueryData<Day>(dayQueryKey(date));
    return Boolean(account && saved && awaitsVictory(account.id, pillar, saved));
  }

  return { celebrating, isAboutToCelebrate, close: () => setCelebrating(undefined) };
}
