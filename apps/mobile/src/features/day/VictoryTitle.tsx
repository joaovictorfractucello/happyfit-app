import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { colors, fonts } from "../../ui/theme";
import { clamp, settle, VICTORY } from "./victory-moment";

const LETTERS = [..."Meta\u00A0batida!"];
const LETTER_DELAY = 0.035;
const RISE = 34;

type Timeline = { moment: SharedValue<number>; release: SharedValue<number> };

export function VictoryTitle(timeline: Timeline) {
  return (
    <View style={styles.row} importantForAccessibility="no-hide-descendants">
      {LETTERS.map((letter, index) => (
        <Letter key={index} letter={letter} index={index} {...timeline} />
      ))}
    </View>
  );
}

function Letter({ letter, index, moment, release }: Timeline & { letter: string; index: number }) {
  const { width } = useWindowDimensions();
  const fontSize = Math.min(width * 0.122, 52);
  const style = useAnimatedStyle(() => {
    const age = moment.value - VICTORY.title - index * LETTER_DELAY;
    return {
      opacity: clamp(age / 0.12) * clamp(release.value),
      transform: [{ translateY: (1 - settle(age)) * RISE }],
    };
  });
  return (
    <Animated.Text allowFontScaling={false} style={[styles.letter, { fontSize }, style]}>
      {letter}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "center" },
  letter: {
    fontFamily: fonts.extraBold,
    lineHeight: 58,
    letterSpacing: -1,
    color: colors.text,
  },
});
