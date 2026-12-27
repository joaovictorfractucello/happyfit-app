import { useNavigation } from "expo-router";
import { useCallback } from "react";

export function useHideTabDock() {
  const navigation = useNavigation();
  return useCallback(
    (hidden: boolean) =>
      navigation.setOptions({
        tabBarStyle: hidden ? { display: "none" } : undefined,
        swipeEnabled: !hidden,
      }),
    [navigation],
  );
}
