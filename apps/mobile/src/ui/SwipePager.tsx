import { useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import {
  Animated,
  Keyboard,
  PanResponder,
  StyleSheet,
  type PanResponderGestureState,
} from "react-native";

const DECISION_DISTANCE = 12;
const HORIZONTAL_DOMINANCE = 2;
const FLING_VELOCITY = 0.3;
const DRAG_TO_TURN = 0.3;
const ELASTICITY = 0.25;
const SETTLE_SPRING = {
  stiffness: 600,
  damping: 50,
  mass: 1,
  overshootClamping: true,
  useNativeDriver: true,
};

type SwipePagerProps = {
  layout: { width: number };
  navigationState: { index: number; routes: { key: string }[] };
  swipeEnabled?: boolean;
  onIndexChange: (index: number) => void;
  onSwipeStart?: () => void;
  onSwipeEnd?: () => void;
  children: (pager: {
    position: Animated.AnimatedInterpolation<number>;
    addEnterListener: () => () => void;
    jumpTo: (key: string) => void;
    render: (scenes: ReactNode) => ReactNode;
  }) => ReactElement;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function stretch(overshoot: number, width: number) {
  const resisted = (1 - 1 / ((Math.abs(overshoot) * ELASTICITY) / width + 1)) * width;
  return Math.sign(overshoot) * resisted;
}

// Replaces react-native-tab-view's native pager, which takes vertical swipes as page turns on Android
// (callstack/react-native-pager-view#1205, fixed only in a version that Expo Go does not ship).
export function Pager({
  layout,
  navigationState,
  swipeEnabled = true,
  onIndexChange,
  onSwipeStart,
  onSwipeEnd,
  children,
}: SwipePagerProps) {
  const { index, routes } = navigationState;
  const { width } = layout;
  const lastPage = routes.length - 1;

  const [offset] = useState(() => new Animated.Value(-index * width));
  const offsetNow = useRef(-index * width);
  const dragStart = useRef(0);
  const targetPage = useRef(index);
  const isVerticalTouch = useRef(false);

  useEffect(() => {
    const listener = offset.addListener(({ value }) => (offsetNow.current = value));
    return () => offset.removeListener(listener);
  }, [offset]);

  function settleOn(page: number, velocity = 0) {
    targetPage.current = page;
    Animated.spring(offset, { ...SETTLE_SPRING, toValue: -page * width, velocity }).start();
    // The navigation render is synchronous and would hold back the first frame of the animation.
    requestAnimationFrame(() => onIndexChange(page));
  }

  useEffect(() => {
    targetPage.current = index;
    offset.setValue(-index * width);
  }, [width]);

  useEffect(() => {
    Keyboard.dismiss();
    if (width && targetPage.current !== index) settleOn(index);
  }, [index]);

  function isSideways({ dx, dy }: PanResponderGestureState) {
    if (Math.abs(dy) > DECISION_DISTANCE && Math.abs(dy) >= Math.abs(dx)) {
      isVerticalTouch.current = true;
    }
    return (
      swipeEnabled &&
      !isVerticalTouch.current &&
      Math.abs(dx) > DECISION_DISTANCE &&
      Math.abs(dx) > Math.abs(dy) * HORIZONTAL_DOMINANCE
    );
  }

  function follow({ dx }: PanResponderGestureState) {
    const dragged = dragStart.current + dx;
    const bounded = clamp(dragged, -lastPage * width, 0);
    offset.setValue(bounded + stretch(dragged - bounded, width));
  }

  function release({ dx, dy, vx }: PanResponderGestureState) {
    onSwipeEnd?.();
    const startPage = Math.round(-dragStart.current / width);
    const sideways = Math.abs(dx) > Math.abs(dy) * HORIZONTAL_DOMINANCE;
    const turned =
      sideways && (Math.abs(vx) > FLING_VELOCITY || Math.abs(dx) > width * DRAG_TO_TURN);
    const nextPage = turned ? startPage - Math.sign(dx) : startPage;
    settleOn(clamp(nextPage, 0, lastPage), vx * 1000);
  }

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponderCapture: () => {
      isVerticalTouch.current = false;
      return false;
    },
    onMoveShouldSetPanResponder: (_, gesture) => isSideways(gesture),
    onPanResponderGrant: () => {
      offset.stopAnimation();
      dragStart.current = offsetNow.current;
      onSwipeStart?.();
      Keyboard.dismiss();
    },
    onPanResponderMove: (_, gesture) => follow(gesture),
    onPanResponderRelease: (_, gesture) => release(gesture),
    onPanResponderTerminate: (_, gesture) => release(gesture),
  });

  const position = useMemo(() => {
    const pages = [0, Math.max(1, lastPage)];
    const source = width ? offset : new Animated.Value(-targetPage.current);
    const page = Animated.divide(source, -(width || 1));
    return page.interpolate({ inputRange: pages, outputRange: pages, extrapolate: "clamp" });
  }, [offset, width, lastPage]);

  return children({
    position,
    addEnterListener: () => () => {},
    jumpTo: (key) => settleOn(routes.findIndex((route) => route.key === key)),
    render: (scenes) => (
      <Animated.View
        style={[
          styles.row,
          width ? { width: routes.length * width, transform: [{ translateX: offset }] } : null,
        ]}
        {...panResponder.panHandlers}
      >
        {scenes}
      </Animated.View>
    ),
  });
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row", alignItems: "stretch" },
});
