import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, spacing } from "../../ui/theme";
import type { Day } from "./day-api";
import { formatHours } from "./format";
import { GoalReward } from "./GoalReward";
import { PillarButton } from "./PillarButton";
import { NightSky, SleepingPenguin, VictorySky } from "./SleepScene";
import { useVictory } from "./useVictory";
import { useVictoryHaptics } from "./useVictoryHaptics";
import { VICTORY } from "./victory-moment";
import { VictoryTitle } from "./VictoryTitle";

const PENGUIN_LANDS = VICTORY.leap - VICTORY.burst + 0.3;

type SleepVictoryProps = { day: Day; xpBefore: number | undefined; onLeave: () => void };

export function SleepVictory({ day, xpBefore, onLeave }: SleepVictoryProps) {
  const insets = useSafeAreaInsets();
  const victory = useVictory(true, { alreadySeen: false, startAt: VICTORY.burst });
  useVictoryHaptics(true, PENGUIN_LANDS);
  const hours = formatHours(day.sleepHours ?? 0);

  return (
    <View style={styles.root}>
      <NightSky bright />
      <VictorySky release={victory.release} />
      <View
        style={[
          styles.content,
          { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.md },
        ]}
      >
        <VictoryTitle text="Noite completa!" {...victory} />
        <Text style={styles.slept} accessibilityLabel={`Noite completa! ${hours} de sono`}>
          {hours}
        </Text>
        <View style={styles.penguin}>
          <SleepingPenguin {...victory} />
        </View>
        {xpBefore !== undefined ? (
          <GoalReward pillar="sleep" xpBefore={xpBefore} {...victory} />
        ) : null}
        <PillarButton pillar="sleep" label="Continuar" onPress={onLeave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, overflow: "hidden", backgroundColor: colors.background },
  content: { flex: 1, gap: spacing.md, paddingHorizontal: spacing.lg - 4 },
  slept: {
    fontFamily: fonts.extraBold,
    fontSize: 44,
    textAlign: "center",
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  penguin: { flex: 1 },
});
