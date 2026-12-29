import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { AppState, Linking } from "react-native";
import { askNotificationPermission, readNotificationPermission } from "./notifications";

export function useNotificationPermission() {
  const { data: permission, refetch } = useQuery({
    queryKey: ["notification-permission"],
    queryFn: readNotificationPermission,
    staleTime: 0,
  });

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void refetch();
    });
    return () => subscription.remove();
  }, [refetch]);

  async function ask() {
    await askNotificationPermission();
    await refetch();
  }

  async function unblock() {
    if (permission?.canAskAgain) await ask();
    else await Linking.openSettings();
  }

  return { blocked: permission?.granted === false, ask, unblock };
}
