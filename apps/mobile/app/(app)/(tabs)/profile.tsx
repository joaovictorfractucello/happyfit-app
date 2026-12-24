import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAccount } from "../../../src/features/auth/account";
import { authApi } from "../../../src/features/auth/auth-api";
import { useSession } from "../../../src/features/auth/session";
import { useResetHatched } from "../../../src/features/hatch/hatch-store";
import { Button } from "../../../src/ui/Button";
import { colors, fonts, spacing } from "../../../src/ui/theme";

export default function ProfileScreen() {
  const router = useRouter();
  const account = useAccount();
  const { signOut } = useSession();
  const { mutateAsync: resetHatched } = useResetHatched(account.data?.id);

  async function replay(route: "/goals" | "/hatch") {
    await resetHatched();
    router.push(route);
  }

  async function leave() {
    await authApi.logout().catch(() => undefined);
    await signOut();
  }

  return (
    <SafeAreaView edges={["top"]} style={styles.root}>
      <Text style={styles.title} accessibilityRole="header">
        Perfil
      </Text>
      <View style={styles.identity}>
        <Text style={styles.name}>{account.data?.name}</Text>
        <Text style={styles.email}>{account.data?.email}</Text>
      </View>
      <View style={styles.actions}>
        <Button label="Minhas metas" variant="ghost" onPress={() => router.push("/goals")} />
        {__DEV__ ? (
          <Button label="Chocar de novo" variant="ghost" onPress={() => void replay("/hatch")} />
        ) : null}
        <Button label="Sair" variant="ghost" onPress={() => void leave()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.lg },
  title: { fontFamily: fonts.extraBold, fontSize: 28, color: colors.text, letterSpacing: -0.8 },
  identity: { gap: 2 },
  name: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  email: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  actions: { gap: spacing.xs },
});
