import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAccount } from "../../../src/features/auth/account";
import { EditGoalForm } from "../../../src/features/profile/EditGoalForm";
import { GOAL_FIELDS, type GoalField } from "../../../src/features/profile/goal-fields";
import { SubpageScreen } from "../../../src/ui/SubpageScreen";
import { BottomSheet } from "../../../src/ui/BottomSheet";
import { SettingRow } from "../../../src/ui/SettingRow";
import { colors, fonts } from "../../../src/ui/theme";

export default function ProfileGoalsScreen() {
  const router = useRouter();
  const account = useAccount();
  const [editing, setEditing] = useState<GoalField | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [openings, setOpenings] = useState(0);
  if (!account.data) return null;
  const { goals, goalsAreGeneric } = account.data;

  function edit(field: GoalField) {
    setEditing(field);
    setOpenings((current) => current + 1);
    setSheetOpen(true);
  }

  return (
    <SubpageScreen
      backLabel="Perfil"
      title="Minhas metas"
      overlay={
        <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)}>
          {editing ? (
            <EditGoalForm
              key={openings}
              field={editing}
              value={goals[editing.key]}
              onSaved={() => setSheetOpen(false)}
            />
          ) : null}
        </BottomSheet>
      }
    >
      <View>
        {GOAL_FIELDS.map((field) => (
          <SettingRow
            key={field.key}
            label={field.label}
            value={field.format(goals[field.key])}
            onPress={() => edit(field)}
          />
        ))}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/goals")}
          style={({ pressed }) => [styles.recalculate, pressed && styles.pressed]}
        >
          <Text style={styles.recalculateLabel}>
            {goalsAreGeneric ? "Personalizar pelo meu corpo" : "Recalcular pelo meu corpo"}
          </Text>
        </Pressable>
      </View>
    </SubpageScreen>
  );
}

const styles = StyleSheet.create({
  recalculate: { minHeight: 76, justifyContent: "center" },
  recalculateLabel: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.brand,
    letterSpacing: -0.3,
  },
  pressed: { opacity: 0.6 },
});
