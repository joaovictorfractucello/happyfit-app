import Animated, { useAnimatedProps, type SharedValue } from "react-native-reanimated";
import Svg, { ClipPath, Defs, G, Path } from "react-native-svg";
import { colors } from "../../ui/theme";
import { DROP_BOTTOM, DROP_FRAME, DROP_PATH } from "./water-drop";
import { WATER_LAYERS, type WaterLayer } from "./water-layers";
import { useWavePhase } from "./Wave";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const RIPPLE = 16;
const VIEW_BOX = `${DROP_FRAME.x} ${DROP_FRAME.y} ${DROP_FRAME.width} ${DROP_FRAME.height}`;

type Size = { width: number; height: number };

export function WaterDrop({ level, size }: { level: SharedValue<number>; size: Size }) {
  return (
    <Svg width={size.width} height={size.height} viewBox={VIEW_BOX}>
      <Defs>
        <ClipPath id="drop">
          <Path d={DROP_PATH} />
        </ClipPath>
      </Defs>
      <Path d={DROP_PATH} fill={colors.raise} />
      <G clipPath="url(#drop)">
        {WATER_LAYERS.map((layer) => (
          <Ripple key={layer.color} level={level} layer={layer} />
        ))}
      </G>
    </Svg>
  );
}

function Ripple({ level, layer }: { level: SharedValue<number>; layer: WaterLayer }) {
  const { color, lift, wavelength, duration, reverse } = layer;
  const phase = useWavePhase(duration);
  const waterProps = useAnimatedProps(() => {
    const shift = reverse ? 1 - phase.value : phase.value;
    const start = DROP_FRAME.x - wavelength * shift;
    const half = wavelength / 2;
    return {
      d: `M${start} ${level.value - lift}q${half / 2} ${-RIPPLE} ${half} 0t${half} 0t${half} 0t${half} 0t${half} 0t${half} 0V${DROP_BOTTOM + 60}H${start}Z`,
    };
  });
  return <AnimatedPath animatedProps={waterProps} fill={color} />;
}
