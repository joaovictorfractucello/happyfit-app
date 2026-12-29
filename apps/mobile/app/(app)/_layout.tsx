import { Stack } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { hasAllConsents, useAccount } from "../../src/features/auth/account";
import { describeError } from "../../src/features/auth/auth-api";
import { useSession } from "../../src/features/auth/session";
import { Button } from "../../src/ui/Button";
import { colors, fonts, spacing } from "../../src/ui/theme";

export default function AppLayout() {
  const account = useAccount();
  const { signOut } = useSession();

  if (account.isPending) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  if (account.isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>{describeError(account.error)}</Text>
        <Button label="Tentar de novo" onPress={() => void account.refetch()} />
        <Button label="Sair" variant="ghost" onPress={() => void signOut()} />
      </View>
    );
  }

  const { blocked } = account.data;
  const consented = hasAllConsents(account.data);
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    >
      <Stack.Protected guard={blocked}>
        <Stack.Screen name="blocked" />
      </Stack.Protected>
      <Stack.Protected guard={!blocked && !consented}>
        <Stack.Screen name="consent" />
      </Stack.Protected>
      <Stack.Protected guard={!blocked && consented}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile/index" />
        <Stack.Screen name="profile/goals" />
        <Stack.Screen name="profile/reminders" />
        <Stack.Screen name="profile/account" />
        <Stack.Screen name="profile/privacy" />
        <Stack.Screen name="profile/lab" />
        <Stack.Screen name="body/[metric]" />
        <Stack.Screen name="day/[date]" />
        <Stack.Screen name="day/[date]/meal" />
        <Stack.Screen name="goals" options={{ animation: "fade" }} />
        <Stack.Screen name="edit-name" />
        <Stack.Screen name="change-password" />
        <Stack.Screen name="hatch" options={{ animation: "fade" }} />
        <Stack.Screen name="level-up" options={{ animation: "fade", gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Screen name="delete-account" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "stretch",
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  message: { fontFamily: fonts.medium, fontSize: 16, color: colors.text, textAlign: "center" },
});
