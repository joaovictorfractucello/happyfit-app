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

  if (account.data.blocked) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>
          Esta conta está bloqueada porque o HappyFit é para maiores de 18 anos.
        </Text>
        <Button label="Sair" variant="ghost" onPress={() => void signOut()} />
      </View>
    );
  }

  const consented = hasAllConsents(account.data);
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    >
      <Stack.Protected guard={!consented}>
        <Stack.Screen name="consent" />
      </Stack.Protected>
      <Stack.Protected guard={consented}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="day/[date]" />
        <Stack.Screen name="day/[date]/meal" />
        <Stack.Screen name="goals" options={{ animation: "fade" }} />
        <Stack.Screen name="edit-name" />
        <Stack.Screen name="edit-goals" />
        <Stack.Screen name="change-password" />
        <Stack.Screen name="hatch" options={{ animation: "fade" }} />
      </Stack.Protected>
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
