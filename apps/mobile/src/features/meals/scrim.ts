import type { ViewStyle } from "react-native";
import { colors } from "../../ui/theme";

export const scrim: ViewStyle = {
  experimental_backgroundImage: `linear-gradient(to bottom, ${colors.background}00 0%, ${colors.background}BF 45%, ${colors.background}EB 100%)`,
};
