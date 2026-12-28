import { Image } from "expo-image";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import floe from "../../../assets/home/floe.jpg";
import { Avatar } from "../../ui/Avatar";
import { colors } from "../../ui/theme";

const ART_HEIGHT_OVER_WIDTH = 2560 / 1440;
const WATERLINE_AT_ART = 0.52;
const BANNER_HEIGHT_OVER_WIDTH = 0.82;
const AVATAR_SIZE = 132;
const AVATAR_BORDER = 6;
const AVATAR_FRAME = AVATAR_SIZE + AVATAR_BORDER * 2;
const AVATAR_OVER_BANNER = 0.62;

export function ProfileBanner() {
  const { width } = useWindowDimensions();
  const artHeight = width * ART_HEIGHT_OVER_WIDTH;
  const height = width * BANNER_HEIGHT_OVER_WIDTH;

  return (
    <View style={{ height: height + AVATAR_FRAME * (1 - AVATAR_OVER_BANNER) }}>
      <View style={[styles.window, { height }]} accessibilityElementsHidden>
        <Image
          source={floe}
          style={[styles.art, { height: artHeight, top: height - artHeight * WATERLINE_AT_ART }]}
        />
        <Svg style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="bannerFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0.6" stopColor={colors.background} stopOpacity={0} />
              <Stop offset="1" stopColor={colors.background} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#bannerFade)" />
        </Svg>
      </View>
      <View style={styles.avatar}>
        <Avatar size={AVATAR_SIZE} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: { overflow: "hidden" },
  art: { position: "absolute", left: 0, right: 0 },
  avatar: {
    position: "absolute",
    bottom: 0,
    alignSelf: "center",
    borderWidth: AVATAR_BORDER,
    borderColor: colors.background,
    borderRadius: AVATAR_FRAME / 2,
  },
});
