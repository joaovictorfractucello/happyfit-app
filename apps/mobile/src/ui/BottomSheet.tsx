import { useIsFocused } from "expo-router";
import { useEffect, type ReactNode } from "react";
import {
  BackHandler,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  LinearTransition,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { InkProvider } from "./ink";
import { radius, spacing } from "./theme";
import { useKeyboardHeight } from "./useKeyboardHeight";

const DRAWER_EASING = Easing.bezier(0.32, 0.72, 0, 1);
const OPEN_MS = 480;
const CLOSE_MS = 300;
const RESIZE_MS = 280;
const SHADOW_ROOM = 40;

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  minHeightRatio?: number;
  bottomSpace?: number;
  children: ReactNode;
};

export function BottomSheet({
  open,
  onClose,
  onBack = onClose,
  minHeightRatio = 0,
  bottomSpace = spacing.xl,
  children,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const keyboardHeight = useKeyboardHeight();
  const progress = useSharedValue(0);
  const sheetHeight = useSharedValue(windowHeight);
  const active = useIsFocused() && open;

  useEffect(() => {
    progress.value = withTiming(open ? 1 : 0, {
      duration: open ? OPEN_MS : CLOSE_MS,
      easing: DRAWER_EASING,
    });
    if (!open) Keyboard.dismiss();
  }, [open, progress]);

  useEffect(() => {
    if (!active) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [active, onBack]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const sheetStyle = useAnimatedStyle(() => {
    const maxHeight = windowHeight - keyboardHeight.value - insets.top - spacing.md;
    return {
      maxHeight,
      minHeight: Math.min(windowHeight * minHeightRatio, maxHeight),
      transform: [
        {
          translateY:
            (1 - progress.value) * (sheetHeight.value + SHADOW_ROOM) - keyboardHeight.value,
        },
      ],
    };
  });
  const contentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.4, 1], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(progress.value, [0.4, 1], [12, 0], Extrapolation.CLAMP) },
    ],
  }));

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={open ? "auto" : "none"}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
    >
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
        />
      </Animated.View>

      <Animated.View
        accessibilityViewIsModal
        layout={LinearTransition.duration(RESIZE_MS).easing(DRAWER_EASING)}
        onLayout={(event) => {
          sheetHeight.value = event.nativeEvent.layout.height;
        }}
        style={[styles.sheet, { paddingBottom: insets.bottom + bottomSpace }, sheetStyle]}
      >
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          style={styles.handleArea}
        >
          <View style={styles.handle} />
        </Pressable>

        <InkProvider tone="light">
          <Animated.View style={[styles.content, contentStyle]}>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          </Animated.View>
        </InkProvider>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(2, 10, 16, 0.6)" },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: "#000000",
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -8 },
    elevation: 16,
  },
  content: { flexGrow: 1, flexShrink: 1, gap: spacing.md },
  scroll: { flexGrow: 1, flexShrink: 1 },
  scrollContent: { flexGrow: 1, justifyContent: "center" },
  handleArea: { alignItems: "center", paddingTop: spacing.sm + 4, paddingBottom: spacing.md },
  handle: { width: 40, height: 5, borderRadius: radius.pill, backgroundColor: "#C9D4DC" },
});
