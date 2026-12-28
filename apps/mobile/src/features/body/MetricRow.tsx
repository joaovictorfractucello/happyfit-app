import { metricHistory, type BodyMeasure, type BodyMetric } from "@happyfit/shared";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { colors, fonts, spacing } from "../../ui/theme";
import { Stroke } from "../home/HomeIcons";
import { BODY_METRICS, formatMetric } from "./metrics";
import { linePath, plotTrend } from "./trend-geometry";

const LINE_AREA = { width: 104, height: 44, inset: 6 };

type MetricRowProps = {
  metric: BodyMetric;
  measures: BodyMeasure[];
  since: string;
  onPress: () => void;
};

export function MetricRow({ metric, measures, since, onPress }: MetricRowProps) {
  const { label } = BODY_METRICS[metric];
  const latest = metricHistory(measures, metric).at(-1);
  const points = plotTrend(metricHistory(measures, metric, since), LINE_AREA);
  const end = points.at(-1);
  const value = latest ? formatMetric(latest.value, metric) : "Sem medida";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, !latest && styles.empty]}>{value}</Text>
      </View>
      {end && points.length > 1 ? (
        <Svg width={LINE_AREA.width} height={LINE_AREA.height} accessibilityElementsHidden>
          <Path
            d={linePath(points)}
            fill="none"
            stroke={colors.level}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx={end.x} cy={end.y} r={4.5} fill={colors.level} />
        </Svg>
      ) : null}
      <Stroke name="next" color={colors.textMuted} size={22} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 84,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  pressed: { opacity: 0.6 },
  text: { flex: 1, gap: 2 },
  label: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.textMuted },
  value: {
    fontFamily: fonts.extraBold,
    fontSize: 24,
    letterSpacing: -0.6,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  empty: { fontFamily: fonts.bold, fontSize: 18, letterSpacing: -0.3 },
});
