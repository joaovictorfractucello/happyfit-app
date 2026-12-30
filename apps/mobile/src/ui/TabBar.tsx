import * as Haptics from "expo-haptics";
import type { MaterialTopTabBarProps } from "expo-router/js-top-tabs";
import { useCallback, useEffect, useState } from "react";
import { Keyboard, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Easing, useSharedValue, withTiming } from "react-native-reanimated";
import type { EdgeInsets } from "react-native-safe-area-context";
import { IceSlab, SNOW_OVERHANG } from "./IceSlab";
import { iconAnimationMs, TabIcon } from "./TabIcon";
import { colors, fonts, radius } from "./theme";

const BAR_HEIGHT = 94;
const DOCK_PADDING_TOP = SNOW_OVERHANG + 2;
const DOCK_MIN_PADDING_BOTTOM = 12;
const BLOCK_TOP = 19;
const BLOCK_WIDTH = 58;
const BLOCK_HEIGHT = 46;
const BLOCK_STEP = 4;
const SUNKEN_SHADOW = 4;
const ICON_SIZE = 36;
const FOCUSED_ICON_SIZE = 40;

const dockPaddingBottom = (insets: EdgeInsets) => Math.max(insets.bottom, DOCK_MIN_PADDING_BOTTOM);

export function tabDockHeight(insets: EdgeInsets) {
  return DOCK_PADDING_TOP + BAR_HEIGHT + dockPaddingBottom(insets);
}

export function TabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: MaterialTopTabBarProps) {
  const [barWidth, setBarWidth] = useState(0);
  const tabWidth = barWidth / state.routes.length;
  const keyboardVisible = useKeyboardVisible();

  const focusedRoute = state.routes[state.index];
  const focusedKey = focusedRoute?.key ?? "";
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
          <>
            <IceSlab width={barWidth} height={BAR_HEIGHT} columns={state.routes.length} />
            {state.routes.map((route, index) => (
              <View
                key={route.key}
                style={[styles.block, { left: index * tabWidth + (tabWidth - BLOCK_WIDTH) / 2 }]}
              >
                {index === state.index ? (
                  <>
                    <View style={[styles.blockStep, styles.sunkenShadow]} />
                    <View style={styles.sunkenFace} />
                  </>
                ) : (
                  <>
                    <View style={[styles.blockStep, styles.raisedStep]} />
                    <View style={[styles.blockFace, styles.raisedFace]} />
                  </>
                )}
              </View>
            ))}
          </>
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
  const progress = useSharedValue(0);

  const animateIcon = useCallback(() => {
    progress.value = 0;
    progress.value = withTiming(1, { duration: iconAnimationMs(name), easing: Easing.linear });
  }, [name, progress]);

  useEffect(() => {
    if (focused) animateIcon();
  }, [focused, animateIcon]);

  const press = () => {
    if (focused) animateIcon();
    onPress();
  };

  return (
    <Pressable
      role="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      onPress={press}
      style={styles.tab}
    >
      {({ pressed }) => (
        <>
          <View style={[styles.slot, (pressed || focused) && styles.slotDown]}>
            <TabIcon
              name={name}
              size={focused ? FOCUSED_ICON_SIZE : ICON_SIZE}
              progress={progress}
            />
          </View>
          <Text style={[styles.label, focused && styles.labelFocused]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dock: { paddingHorizontal: 12, paddingTop: DOCK_PADDING_TOP, backgroundColor: colors.background },
  bar: { height: BAR_HEIGHT, flexDirection: "row" },
  block: {
    position: "absolute",
    top: BLOCK_TOP,
    left: 0,
    width: BLOCK_WIDTH,
    height: BLOCK_HEIGHT + BLOCK_STEP,
  },
  blockStep: { ...StyleSheet.absoluteFill, top: BLOCK_STEP, borderRadius: radius.md },
  blockFace: { height: BLOCK_HEIGHT, borderRadius: radius.md },
  raisedStep: { backgroundColor: "#081827" },
  raisedFace: { backgroundColor: "#1D425E" },
  sunkenShadow: { backgroundColor: "#2F6388" },
  sunkenFace: {
    ...StyleSheet.absoluteFill,
    top: BLOCK_STEP + SUNKEN_SHADOW,
    borderRadius: radius.md,
    backgroundColor: colors.brand,
  },
  tab: { flex: 1, alignItems: "center", paddingTop: BLOCK_TOP },
  slot: {
    width: BLOCK_WIDTH,
    height: BLOCK_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  slotDown: { transform: [{ translateY: BLOCK_STEP }] },
  label: { marginTop: 7, fontFamily: fonts.bold, fontSize: 12, color: colors.textMuted },
  labelFocused: { fontFamily: fonts.extraBold, color: colors.text },
});
