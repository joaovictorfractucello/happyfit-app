import { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type ArcGaugeProps = {
  size: number;
  strokeWidth: number;
  progress: number;
  color: string;
  trackColor: string;
  sweepDegrees?: number;
};

export function ArcGauge({
  size,
  strokeWidth,
  progress,
  color,
  trackColor,
  sweepDegrees = 360,
}: ArcGaugeProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcLength = (circumference * sweepDegrees) / 360;
  const startAngle = sweepDegrees === 360 ? -90 : 90 + (360 - sweepDegrees) / 2;
  const center = size / 2;
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.value = withTiming(Math.min(Math.max(progress, 0), 1), {
      duration: 900,
      easing: Easing.out(Easing.cubic),
    });
  }, [fill, progress]);

  const progressProps = useAnimatedProps(() => ({
    strokeDashoffset: arcLength * (1 - fill.value),
    strokeOpacity: fill.value > 0.005 ? 1 : 0,
  }));

  const shared = {
    cx: center,
    cy: center,
    r: radius,
    fill: "none",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeDasharray: [arcLength, circumference],
    transform: `rotate(${startAngle} ${center} ${center})`,
  };

  return (
    <Svg width={size} height={size} accessibilityElementsHidden>
      <Circle {...shared} stroke={trackColor} />
      <AnimatedCircle {...shared} stroke={color} animatedProps={progressProps} />
    </Svg>
  );
}
