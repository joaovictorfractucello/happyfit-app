import * as Haptics from "expo-haptics";
import type { BottomTabBarProps } from "expo-router/tabs";
import { useEffect, useState } from "react";
import { Keyboard, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import type { EdgeInsets } from "react-native-safe-area-context";
import { colors, fonts } from "./theme";

const TAB_ICONS: Record<string, string> = {
  index: "M12 2.5 2.5 11H5v9.5h5V15h4v5.5h5V11h2.5z",
  register:
    "M8.5 3h7l2 3H22v15H2V6h4.5zM12 8.5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z",
  progress: "M3 12h4.5v9H3zM9.8 3h4.4v18H9.8zM16.5 8H21v13h-4.5z",
};

const BAR_HEIGHT = 64;
const DOCK_PADDING_TOP = 8;
const DOCK_MIN_PADDING_BOTTOM = 12;
const INDICATOR_INSET = 6;
const SPRING = { damping: 18, stiffness: 220, mass: 0.8 };

const dockPaddingBottom = (insets: EdgeInsets) => Math.max(insets.bottom, DOCK_MIN_PADDING_BOTTOM);

export function tabDockHeight(insets: EdgeInsets) {
  return DOCK_PADDING_TOP + BAR_HEIGHT + dockPaddingBottom(insets);
}

export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const [barWidth, setBarWidth] = useState(0);
  const tabWidth = barWidth / state.routes.length;
  const indicatorX = useSharedValue(0);
  const keyboardVisible = useKeyboardVisible();

  useEffect(() => {
    if (tabWidth === 0) return;
    indicatorX.value = withSpring(state.index * tabWidth + INDICATOR_INSET, SPRING);
  }, [indicatorX, state.index, tabWidth]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  const focusedKey = state.routes[state.index]?.key ?? "";
  const barStyle = StyleSheet.flatten(descriptors[focusedKey]?.options.tabBarStyle);
  const hiddenByScreen = (barStyle as ViewStyle | undefined)?.display === "none";

  if (keyboardVisible || hiddenByScreen) return null;

  return (
    <View style={[styles.dock, { paddingBottom: dockPaddingBottom(insets) }]}>
      <View
        role="tablist"
        style={styles.bar}
        onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
      >
        {tabWidth > 0 ? (
          <Animated.View
            style={[styles.indicator, { width: tabWidth - INDICATOR_INSET * 2 }, indicatorStyle]}
          />
        ) : null}
        {state.routes.map((route, index) => {
          const focused = index === state.index;
          const label = descriptors[route.key]?.options.title ?? route.name;
          const onPress = () => {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (focused || event.defaultPrevented) return;
            void Haptics.selectionAsync();
            navigateToTab(route.key);
          };
          return (
            <Tab
              key={route.key}
              name={route.name}
              label={label}
              focused={focused}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
}

function useKeyboardVisible(): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const shown = Keyboard.addListener("keyboardDidShow", () => setVisible(true));
    const hidden = Keyboard.addListener("keyboardDidHide", () => setVisible(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return visible;
}

type TabProps = { name: string; label: string; focused: boolean; onPress: () => void };

function Tab({ name, label, focused, onPress }: TabProps) {
  const scale = useSharedValue(1);
  const tint = focused ? colors.brand : colors.textMuted;

  useEffect(() => {
    if (!focused) return;
    scale.value = withSequence(withTiming(0.82, { duration: 90 }), withSpring(1, SPRING));
  }, [focused, scale]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      role="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.tab}
    >
      <Animated.View style={iconStyle}>
        <TabIcon name={name} color={tint} />
      </Animated.View>
      <Text style={[styles.label, { color: tint }, focused && styles.labelFocused]}>{label}</Text>
    </Pressable>
  );
}

function TabIcon({ name, color }: { name: string; color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" accessibilityElementsHidden>
      {name === "profile" ? (
        <>
          <Circle cx={12} cy={7} r={4.5} fill={color} />
          <Path d="M3 22c0-6 4-9.5 9-9.5s9 3.5 9 9.5z" fill={color} />
        </>
      ) : (
        <Path d={TAB_ICONS[name] ?? ""} fill={color} fillRule="evenodd" />
      )}
    </Svg>
  );
}

const styles = StyleSheet.create({
  dock: { paddingHorizontal: 16, paddingTop: DOCK_PADDING_TOP, backgroundColor: colors.background },
  bar: {
    height: BAR_HEIGHT,
    flexDirection: "row",
    borderRadius: BAR_HEIGHT / 2,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  indicator: {
    position: "absolute",
    top: INDICATOR_INSET,
    bottom: INDICATOR_INSET,
    borderRadius: (BAR_HEIGHT - INDICATOR_INSET * 2) / 2,
    backgroundColor: `${colors.brand}24`,
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  label: { fontFamily: fonts.semiBold, fontSize: 11 },
  labelFocused: { fontFamily: fonts.bold },
});
