import type { BodyMetric, MetricPoint } from "@happyfit/shared";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";
import { colors, fonts } from "../../ui/theme";
import { formatCalendarDay } from "../day/format";
import { formatDecimal } from "../meals/meal-draft";
import { formatMetric } from "./metrics";
import { linePath, plotTrend } from "./trend-geometry";

const HEIGHT = 220;
const INSET = 12;
const VALUE_GUTTER = 56;
const LABEL_HEIGHT = 20;

type TrendChartProps = { history: MetricPoint[]; metric: BodyMetric; today: string };

export function TrendChart({ history, metric, today }: TrendChartProps) {
  const [width, setWidth] = useState(0);
  const points = plotTrend(history, { width: width - VALUE_GUTTER, height: HEIGHT, inset: INSET });
  const first = history[0];
  const last = history.at(-1);
  const start = points[0];
  const end = points.at(-1);
  const dayName = (date: string) => (date === today ? "hoje" : formatCalendarDay(date));

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={
        first && last
          ? `De ${formatMetric(first.value, metric)}, ${dayName(first.date)}, para ${formatMetric(last.value, metric)}, ${dayName(last.date)}`
          : undefined
      }
    >
      <View style={styles.plot}>
        {width > 0 && start && end ? (
          <>
            <Svg width={width} height={HEIGHT}>
              {valueGuides(points).map(({ value, y }) => (
                <Line
                  key={value}
                  x1={0}
                  y1={y}
                  x2={width - VALUE_GUTTER}
                  y2={y}
                  stroke={colors.line}
                  strokeWidth={1}
                />
              ))}
              <Path
                d={`${linePath(points)}L${end.x} ${HEIGHT}L${start.x} ${HEIGHT}Z`}
                fill={colors.level}
                fillOpacity={0.1}
              />
              <Path
                d={linePath(points)}
                fill="none"
                stroke={colors.level}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Circle
                cx={end.x}
                cy={end.y}
                r={7}
                fill={colors.level}
                stroke={colors.background}
                strokeWidth={2}
              />
            </Svg>
            {valueGuides(points).map(({ value, y }) => (
              <Text key={value} style={[styles.value, { top: y - LABEL_HEIGHT / 2 }]}>
                {formatDecimal(value)}
              </Text>
            ))}
          </>
        ) : null}
      </View>
      {first && last ? (
        <View style={styles.dates}>
          <Text style={styles.date}>{dayName(first.date)}</Text>
          <Text style={styles.date}>{dayName(last.date)}</Text>
        </View>
      ) : null}
    </View>
  );
}

function valueGuides(points: { value: number; y: number }[]) {
  const byHeight = [...points].sort((a, b) => a.y - b.y);
  const highest = byHeight[0];
  const lowest = byHeight.at(-1);
  if (!highest || !lowest) return [];
  return lowest.y - highest.y < LABEL_HEIGHT ? [highest] : [highest, lowest];
}

const styles = StyleSheet.create({
  plot: { height: HEIGHT },
  value: {
    position: "absolute",
    right: 0,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: LABEL_HEIGHT,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  dates: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    paddingRight: VALUE_GUTTER,
  },
  date: { fontFamily: fonts.medium, fontSize: 15, color: colors.textMuted },
});
