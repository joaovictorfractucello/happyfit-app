import { MIN_SLEEP_HOURS, type Goals } from "@happyfit/shared";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { colors, fonts, spacing } from "../../ui/theme";
import { formatInteger, formatLiters } from "../day/format";
import { Glyph, type GlyphName } from "../home/HomeIcons";
import { GuideTalk } from "../onboarding/GuideTalk";
import { StepLayout } from "../onboarding/StepLayout";

type DailyGoal = {
  icon: GlyphName;
  color: string;
  action: string;
  amount: string;
  detail: string;
};

type PlanReadyProps = { goals: Goals; onBack: () => void; action: ReactNode };

function dailyGoalsOf(goals: Goals): DailyGoal[] {
  return [
    {
      icon: "cutlery",
      color: colors.food,
      action: "Comer",
      amount: `${formatInteger(goals.kcal)} kcal`,
      detail: `com ${goals.proteinG} g de proteína`,
    },
    {
      icon: "drop",
      color: colors.water,
      action: "Beber",
      amount: formatLiters(goals.waterMl),
      detail: "de água",
    },
    {
      icon: "moon",
      color: colors.sleep,
      action: "Dormir",
      amount: `${MIN_SLEEP_HOURS} horas`,
      detail: "ou mais por noite",
    },
  ];
}

export function PlanReady({ goals, onBack, action }: PlanReadyProps) {
  return (
    <StepLayout onBack={onBack} action={action}>
      <GuideTalk pose="pointing" text="Esse é o seu plano de cada dia. Bora?" />
      <View style={styles.cards}>
        {dailyGoalsOf(goals).map((goal, index) => (
          <GoalCard key={goal.icon} goal={goal} order={index} />
        ))}
        <Text style={styles.reassurance}>Você pode mudar isso depois, no Perfil.</Text>
      </View>
    </StepLayout>
  );
}

function GoalCard({ goal, order }: { goal: DailyGoal; order: number }) {
  return (
    <Animated.View
      accessible
      entering={FadeInDown.delay(250 + order * 120).duration(280)}
      style={styles.card}
    >
      <View style={styles.icon}>
        <View style={[styles.iconTint, { backgroundColor: goal.color }]} />
        <Glyph name={goal.icon} color={goal.color} size={36} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.label}>{goal.action}</Text>
        <Text style={styles.amount}>{goal.amount}</Text>
        <Text style={styles.label}>{goal.detail}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cards: { gap: spacing.sm + 4 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  icon: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    overflow: "hidden",
  },
  iconTint: { ...StyleSheet.absoluteFill, opacity: 0.15 },
  texts: { flex: 1 },
  label: { fontFamily: fonts.semiBold, fontSize: 16, lineHeight: 21, color: colors.textMuted },
  amount: { fontFamily: fonts.extraBold, fontSize: 27, lineHeight: 34, color: colors.text },
  reassurance: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
    color: colors.textMuted,
  },
});
