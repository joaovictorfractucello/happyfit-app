import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg from "react-native-svg";
import {
  LOGO_SIZE,
  SYMBOL_ASPECT_RATIO,
  SYMBOL_PATHS,
  SYMBOL_VIEW_BOX,
  logoProportions,
} from "../../ui/Logo";
import { ramp } from "../hatch/timeline";
import { SLIDE, ZOOM_MS, easeInOut, letterTiming, symbolTiming } from "./timeline";
import { TracedPath } from "./TracedPath";
import { WORDMARK } from "./wordmark";

const SYMBOL_PATH_LENGTHS = [518, 335];
const SYMBOL_STROKE = 4;
const LETTER_STROKE = 35;
const INTRO_ZOOM = 2.6;
const EXIT_ZOOM = 40;

const { symbolHeight, gap } = logoProportions(LOGO_SIZE);
const symbolWidth = symbolHeight * SYMBOL_ASPECT_RATIO;
const zoomed = { width: symbolWidth * INTRO_ZOOM, height: symbolHeight * INTRO_ZOOM };

const lineHeight = WORDMARK.ascender - WORDMARK.descender;
const nameWidth = (WORDMARK.width * LOGO_SIZE) / WORDMARK.unitsPerEm;
const nameHeight = (lineHeight * LOGO_SIZE) / WORDMARK.unitsPerEm;

type SplashLogoProps = { intro: SharedValue<number>; exit: SharedValue<number> };

export function SplashLogo({ intro, exit }: SplashLogoProps) {
  const zoomStyle = useAnimatedStyle(() => {
    const progress = ramp(exit.value, 0, ZOOM_MS);
    return { transform: [{ scale: EXIT_ZOOM ** (progress * progress) }] };
  });

  const symbolStyle = useAnimatedStyle(() => {
    const slide = easeInOut(ramp(intro.value, SLIDE.startsAt, SLIDE.lasts));
    return {
      transform: [
        { translateX: ((gap + nameWidth) / 2) * (1 - slide) },
        { scale: 1 + (1 / INTRO_ZOOM - 1) * slide },
      ],
    };
  });

  return (
    <Animated.View style={[styles.lockup, zoomStyle]}>
      <View style={styles.symbolSlot}>
        <Animated.View style={[styles.zoomedSymbol, symbolStyle]}>
          <Svg width={zoomed.width} height={zoomed.height} viewBox={SYMBOL_VIEW_BOX}>
            {SYMBOL_PATHS.map((path, index) => (
              <TracedPath
                key={path}
                path={path}
                length={SYMBOL_PATH_LENGTHS[index] ?? 0}
                strokeWidth={SYMBOL_STROKE}
                timing={symbolTiming(index)}
                intro={intro}
              />
            ))}
          </Svg>
        </Animated.View>
      </View>
      <Svg
        width={nameWidth}
        height={nameHeight}
        viewBox={`0 ${-WORDMARK.ascender} ${WORDMARK.width} ${lineHeight}`}
      >
        {WORDMARK.letters.map((letter, index) => (
          <TracedPath
            key={index}
            path={letter.d}
            length={letter.length}
            strokeWidth={LETTER_STROKE}
            timing={letterTiming(index)}
            intro={intro}
          />
        ))}
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  lockup: {
    ...StyleSheet.absoluteFill,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap,
  },
  symbolSlot: { width: symbolWidth, height: symbolHeight },
  zoomedSymbol: {
    position: "absolute",
    left: (symbolWidth - zoomed.width) / 2,
    top: (symbolHeight - zoomed.height) / 2,
  },
});
