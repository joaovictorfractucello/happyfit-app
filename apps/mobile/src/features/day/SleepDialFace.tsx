import { memo } from "react";
import { StyleSheet } from "react-native";
import Svg, { Circle, Line, Text as SvgText } from "react-native-svg";
import { fonts } from "../../ui/theme";
import { pointAt } from "./dial-geometry";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const DEPTH = 5;
const ROOM_FOR_LABELS = 98;
const ROOM_FOR_TICKS = 72;

type SleepDialFaceProps = { size: number; radius: number; ring: number };

export const SleepDialFace = memo(function SleepDialFace({
  size,
  radius,
  ring,
}: SleepDialFaceProps) {
  const center = size / 2;
  const inner = radius - ring / 2;
  const track = { cx: center, r: radius, fill: "none", strokeWidth: ring };

  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
      <Circle cx={center} cy={center} r={inner} fill="#150F32" fillOpacity={0.75} />
      <Circle {...track} cy={center + DEPTH} stroke="#150F32" />
      <Circle {...track} cy={center} stroke="#33276A" />
      <Circle {...track} cy={center} strokeWidth={ring - 6} stroke="#291F56" />
      {inner >= ROOM_FOR_TICKS
        ? HOURS.map((hour) => {
            const major = hour % 6 === 0;
            const from = pointAt(hour * 60, inner - 8, center);
            const to = pointAt(hour * 60, inner - (major ? 16 : 12), center);
            return (
              <Line
                key={hour}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={major ? "#B8ADE3" : "#6F62A8"}
                strokeWidth={major ? 3 : 2}
                strokeLinecap="round"
              />
            );
          })
        : null}
      {inner >= ROOM_FOR_LABELS
        ? [0, 6, 12, 18].map((hour) => {
            const label = pointAt(hour * 60, inner - 29, center);
            return (
              <SvgText
                key={hour}
                x={label.x}
                y={label.y + 5}
                fill="#B8ADE3"
                fontSize={15}
                fontFamily={fonts.bold}
                textAnchor="middle"
              >
                {hour}
              </SvgText>
            );
          })
        : null}
    </Svg>
  );
});
