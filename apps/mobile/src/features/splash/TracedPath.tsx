import Animated, { useAnimatedProps, type SharedValue } from "react-native-reanimated";
import { Path } from "react-native-svg";
import { colors } from "../../ui/theme";
import { ramp } from "../hatch/timeline";
import { easeInOut, type StrokeTiming } from "./timeline";

const AnimatedPath = Animated.createAnimatedComponent(Path);

type TracedPathProps = {
  path: string;
  length: number;
  strokeWidth: number;
  timing: StrokeTiming;
  intro: SharedValue<number>;
};

export function TracedPath({ path, length, strokeWidth, timing, intro }: TracedPathProps) {
  const tracedProps = useAnimatedProps(() => {
    const traced = easeInOut(ramp(intro.value, timing.traceStartsAt, timing.traceLasts));
    const hasStarted = intro.value > timing.traceStartsAt;
    return {
      strokeDashoffset: length * (1 - traced),
      strokeOpacity: hasStarted ? 1 - ramp(intro.value, timing.fadesAt, timing.fadeLasts) : 0,
      fillOpacity: ramp(intro.value, timing.fillStartsAt, timing.fillLasts),
    };
  });

  return (
    <AnimatedPath
      d={path}
      fill="#FFFFFF"
      stroke={colors.brand}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      strokeDasharray={[length, length]}
      animatedProps={tracedProps}
    />
  );
}
