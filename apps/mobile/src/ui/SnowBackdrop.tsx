import { StyleSheet } from "react-native";
import Svg, { Defs, G, Path, Pattern, Rect } from "react-native-svg";
import { colors } from "./theme";

const ARM = "M12 0v24M12 3.5 9.5 1.5M12 3.5l2.5-2M12 20.5l-2.5 2M12 20.5l2.5 2";

function Flake({ x, y, turn = 0 }: { x: number; y: number; turn?: number }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${turn} 12 12)`}>
      <Path d={ARM} />
      <Path d={ARM} transform="rotate(60 12 12)" />
      <Path d={ARM} transform="rotate(120 12 12)" />
    </G>
  );
}

export function SnowBackdrop() {
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden>
      <Defs>
        <Pattern id="snow" width={240} height={208} patternUnits="userSpaceOnUse">
          <G
            fill="none"
            stroke={colors.textMuted}
            strokeOpacity={0.07}
            strokeWidth={1.6}
            strokeLinecap="round"
          >
            <Flake x={40} y={30} />
            <Flake x={150} y={126} turn={15} />
          </G>
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#snow)" />
    </Svg>
  );
}
