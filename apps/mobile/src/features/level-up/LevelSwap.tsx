import { StyleSheet, View, type StyleProp, type TextStyle } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { share, VICTORY } from "../day/victory-moment";

const POP_SECONDS = 0.4;

type LevelSwapProps = {
  before: string;
  after: string;
  pop: number;
  textStyle: StyleProp<TextStyle>;
  moment: SharedValue<number>;
};

export function LevelSwap({ before, after, pop, textStyle, moment }: LevelSwapProps) {
  const popStyle = useAnimatedStyle(() => {
    const popped = share(moment.value, VICTORY.burst, VICTORY.burst + POP_SECONDS);
    return { transform: [{ scale: 1 + pop * Math.sin(Math.PI * popped) }] };
  });
  const beforeStyle = useAnimatedStyle(() => ({ opacity: moment.value < VICTORY.burst ? 1 : 0 }));
  const afterStyle = useAnimatedStyle(() => ({ opacity: moment.value < VICTORY.burst ? 0 : 1 }));

  return (
    <Animated.View style={popStyle}>
      <Animated.Text allowFontScaling={false} numberOfLines={1} style={[textStyle, afterStyle]}>
        {after}
      </Animated.Text>
      <View style={StyleSheet.absoluteFill}>
        <Animated.Text allowFontScaling={false} numberOfLines={1} style={[textStyle, beforeStyle]}>
          {before}
        </Animated.Text>
      </View>
    </Animated.View>
  );
}
