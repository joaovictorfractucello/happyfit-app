import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAccount } from "../../../src/features/auth/account";
import { authApi } from "../../../src/features/auth/auth-api";
import { useSession } from "../../../src/features/auth/session";
import { useLevels } from "../../../src/features/day/day-api";
import { formatInteger, formatLiters } from "../../../src/features/day/format";
import { Stroke } from "../../../src/features/home/HomeIcons";
import { ProfileBanner } from "../../../src/features/profile/ProfileBanner";
import { BACK_BUTTON_EDGE, BackButton } from "../../../src/ui/IconButton";
import { SettingRow } from "../../../src/ui/SettingRow";
import { colors, fonts, spacing } from "../../../src/ui/theme";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const levels = useLevels();
  const { signOut } = useSession();
  if (!account.data) return null;
  const { name, goals } = account.data;

  async function leave() {
    await authApi.logout().catch(() => undefined);
    await signOut();
  }

  function confirmLeave() {
    Alert.alert("Sair da conta?", "Você vai precisar entrar de novo.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: () => void leave() },
    ]);
  }

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}
        showsVerticalScrollIndicator={false}
      >
        <ProfileBanner />
        <View style={styles.identity}>
          <Text style={styles.name} numberOfLines={2} accessibilityRole="header">
            {name}
          </Text>
          <Text style={styles.level}>{levels.data ? `Nível ${levels.data.level}` : " "}</Text>
        </View>
        <View style={styles.rows}>
          <SettingRow
            label="Minhas metas"
            description={`${formatInteger(goals.kcal)} kcal, ${formatLiters(goals.waterMl)}`}
            onPress={() => router.push("/profile/goals")}
          />
          <SettingRow
            label="Lembretes"
            description="Quando o pinguim te chama"
            onPress={() => router.push("/profile/reminders")}
          />
          <SettingRow
            label="Conta"
            description="Nome e senha"
            onPress={() => router.push("/profile/account")}
          />
          <SettingRow
            label="Privacidade"
            description="Seus dados e termos"
            onPress={() => router.push("/profile/privacy")}
          />
          {__DEV__ ? (
            <SettingRow
              label="Testes"
              description="Só em desenvolvimento"
              onPress={() => router.push("/profile/lab")}
            />
          ) : null}
        </View>
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            onPress={confirmLeave}
            style={({ pressed }) => [styles.leave, pressed && styles.pressed]}
          >
            <Stroke name="exit" color={colors.danger} size={22} />
            <Text style={styles.leaveLabel}>Sair</Text>
          </Pressable>
          <Text style={styles.version}>HappyFit {Constants.expoConfig?.version}</Text>
        </View>
      </ScrollView>
      <View style={[styles.back, { top: insets.top + spacing.sm }]}>
        <BackButton onPress={() => router.dismissTo("/")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  back: { position: "absolute", left: BACK_BUTTON_EDGE },
  identity: {
    alignItems: "center",
    gap: 2,
    paddingTop: spacing.sm + 4,
    paddingHorizontal: spacing.lg,
  },
  name: {
    fontFamily: fonts.extraBold,
    fontSize: 28,
    color: colors.text,
    letterSpacing: -0.8,
    textAlign: "center",
  },
  level: { fontFamily: fonts.bold, fontSize: 18, color: colors.level },
  rows: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  footer: { alignItems: "center", gap: spacing.xs, paddingTop: spacing.lg },
  leave: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: spacing.lg,
  },
  leaveLabel: { fontFamily: fonts.bold, fontSize: 18, color: colors.danger },
  pressed: { opacity: 0.6 },
  version: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
});
