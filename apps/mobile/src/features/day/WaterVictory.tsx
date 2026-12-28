import { useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing } from "../../ui/theme";
import type { Day } from "./day-api";
import { PillarButton } from "./PillarButton";
import { useVictoryHaptics } from "./useVictoryHaptics";
import { VICTORY } from "./victory-moment";
import { WaterScene } from "./WaterScene";

type WaterVictoryProps = { day: Day; xpBefore: number | undefined; onLeave: () => void };

export function WaterVictory({ day, xpBefore, onLeave }: WaterVictoryProps) {
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  const [footerTop, setFooterTop] = useState(0);

  const ready = height > 0 && footerTop > 0;
  useVictoryHaptics(ready, VICTORY.burst);

  const measureFooter = ({ nativeEvent }: LayoutChangeEvent) => setFooterTop(nativeEvent.layout.y);

  return (
    <View style={styles.root} onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}>
      {ready ? (
        <WaterScene
          celebrate
          progress={1}
          height={height}
          top={insets.top + spacing.md}
          bottom={footerTop}
          reactionKey={0}
          waterMl={day.waterMl}
          missingMl={0}
          xpBefore={xpBefore}
        />
      ) : null}
      <View
        style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}
        onLayout={measureFooter}
      >
        <PillarButton pillar="water" label="Continuar" onPress={onLeave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    justifyContent: "flex-end",
    overflow: "hidden",
    backgroundColor: colors.background,
  },
  footer: { paddingHorizontal: spacing.lg - 4 },
});
