import { useRouter } from "expo-router";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAccount } from "../../src/features/auth/account";
import { authApi } from "../../src/features/auth/auth-api";
import { useSession } from "../../src/features/auth/session";
import { formatInteger, formatLiters } from "../../src/features/day/format";
import { useResetHatched } from "../../src/features/hatch/hatch-store";
import { RARITIES, RARITY_LOOKS } from "../../src/features/hatch/rarity";
import { Stroke } from "../../src/features/home/HomeIcons";
import { Avatar } from "../../src/ui/Avatar";
import { ScreenHeader } from "../../src/ui/ScreenHeader";
import { SnowBackdrop } from "../../src/ui/SnowBackdrop";
import { colors, fonts, spacing } from "../../src/ui/theme";

export default function ProfileScreen() {
  const router = useRouter();
  const account = useAccount();
  const { signOut } = useSession();
  const { mutateAsync: resetHatched } = useResetHatched(account.data?.id);
  if (!account.data) return null;
  const { name, email, goals, goalsAreGeneric, hasPassword, profile } = account.data;

  async function replayHatching() {
    await resetHatched();
    router.push("/hatch");
  }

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
      <SnowBackdrop />
      <SafeAreaView edges={["top", "bottom"]} style={styles.root}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ScreenHeader
            title="Perfil"
            back={{ label: "Início", onPress: () => router.dismissTo("/") }}
          />

          <View style={styles.identity}>
            <Avatar size={64} />
            <View style={styles.identityText}>
              <Text style={styles.name} numberOfLines={1}>
                {name}
              </Text>
              <Text style={styles.muted} numberOfLines={1}>
                {email}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Minhas metas</Text>
            <Text style={styles.muted}>
              {goalsAreGeneric
                ? "Metas genéricas. Responda 6 perguntas para ajustar ao seu corpo."
                : profile?.heightCm && profile.weightKg
                  ? `${profile.heightCm} cm · ${String(profile.weightKg).replace(".", ",")} kg`
                  : "Ajustadas à mão."}
            </Text>
            <View style={styles.goals}>
              <Goal label="Calorias" value={`${formatInteger(goals.kcal)} kcal`} />
              <Goal label="Água" value={formatLiters(goals.waterMl)} />
              <Goal label="Proteína" value={`${goals.proteinG} g`} color={colors.protein} />
              <Goal label="Carboidrato" value={`${goals.carbsG} g`} color={colors.carbs} />
              <Goal label="Gordura" value={`${goals.fatG} g`} color={colors.fat} />
            </View>
            <Row label="Editar à mão" onPress={() => router.push("/edit-goals")} />
            <Row
              label={goalsAreGeneric ? "Personalizar metas" : "Recalcular pelo meu corpo"}
              onPress={() => router.push("/goals")}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Conta</Text>
            <Row label="Mudar nome" onPress={() => router.push("/edit-name")} />
            {hasPassword ? (
              <Row label="Trocar senha" onPress={() => router.push("/change-password")} />
            ) : (
              <Text style={styles.muted}>Você entra com o Google, sem senha no app.</Text>
            )}
            <Row label="Sair" color={colors.danger} onPress={confirmLeave} />
          </View>

          {__DEV__ ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Testar onboarding</Text>
              <Text style={styles.muted}>Do começo ao ovo, sem mudar suas metas.</Text>
              <Row
                label="Ver onboarding completo"
                color={colors.brand}
                onPress={() => router.push({ pathname: "/goals", params: { rehearsal: "1" } })}
              />
            </View>
          ) : null}

          {__DEV__ ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Testar ovos</Text>
              <Text style={styles.muted}>Só aparece em desenvolvimento.</Text>
              {RARITIES.map((rarity) => (
                <Row
                  key={rarity}
                  label={RARITY_LOOKS[rarity].label}
                  color={RARITY_LOOKS[rarity].color}
                  onPress={() => router.push({ pathname: "/hatch", params: { rarity } })}
                />
              ))}
              <Row label="Primeiro ovo da conta" onPress={() => void replayHatching()} />
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Goal({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.goal} accessible>
      <Text style={[styles.goalLabel, color ? { color } : null]}>{label}</Text>
      <Text style={styles.goalValue}>{value}</Text>
    </View>
  );
}

function Row({ label, color, onPress }: { label: string; color?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text style={[styles.rowLabel, color ? { color } : null]}>{label}</Text>
      <Stroke name="next" color={color ?? colors.textMuted} size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: 28,
  },
  identity: { flexDirection: "row", alignItems: "center", gap: 14 },
  identityText: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  muted: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  section: { gap: 4 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.text, letterSpacing: -0.3 },
  goals: { flexDirection: "row", flexWrap: "wrap", paddingVertical: 8, rowGap: 14 },
  goal: { width: "33.33%", gap: 2 },
  goalLabel: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.textMuted },
  goalValue: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  row: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  rowLabel: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.text },
  pressed: { opacity: 0.6 },
});
