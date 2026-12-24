import Svg, { Path, Rect } from "react-native-svg";
import { colors } from "../../ui/theme";

const ICON_SIZE = 28;

const OBJECTIVE_PATHS = {
  gain: "M12 3l8 9h-5v9H9v-9H4z",
  maintain: "M4 8h16v3H4zM4 13h16v3H4z",
  lose: "M12 21l-8-9h5V3h6v9h5z",
} as const;

export function ObjectiveIcon({ objective }: { objective: keyof typeof OBJECTIVE_PATHS }) {
  return (
    <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" accessibilityElementsHidden>
      <Path d={OBJECTIVE_PATHS[objective]} fill={colors.brand} />
    </Svg>
  );
}

const BAR_HEIGHTS = [8, 14, 20] as const;

export function ActivityIcon({ level }: { level: 1 | 2 | 3 }) {
  return (
    <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" accessibilityElementsHidden>
      {BAR_HEIGHTS.map((height, index) => (
        <Rect
          key={height}
          x={2 + index * 8}
          y={22 - height}
          width={6}
          height={height}
          rx={2}
          fill={index < level ? colors.brand : colors.line}
        />
      ))}
    </Svg>
  );
}
