import * as Haptics from "expo-haptics";
import { useIsFocused } from "expo-router";
import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { Alert, BackHandler, StyleSheet, View } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { AiNotice } from "./AiNotice";
import { AnalyzingMeal } from "./AnalyzingMeal";
import { CameraCapture } from "./CameraCapture";
import { DescribeForm } from "./DescribeForm";
import { MealReview } from "./MealReview";
import { useFrequentMeals, type FrequentMeal } from "./meals-api";
import { PhotoPreview } from "./PhotoPreview";
import { useMealCapture } from "./useMealCapture";
import { BottomSheet } from "../../ui/BottomSheet";
import { ScreenHeader } from "../../ui/ScreenHeader";
import { SnowBackdrop } from "../../ui/SnowBackdrop";
import { colors, radius, spacing } from "../../ui/theme";

type RegisterMealProps = {
  date: string;
  pastDayLabel?: string;
  switcher?: ReactNode;
  onSwitcherAllowed?: (allowed: boolean) => void;
  tabDock?: { height: number; onHide: (hidden: boolean) => void };
  onSaved: () => void;
  onLeave?: () => void;
};

export function RegisterMeal({
  date,
  pastDayLabel,
  switcher,
  onSwitcherAllowed,
  tabDock,
  onSaved,
  onLeave,
}: RegisterMealProps) {
  const focused = useIsFocused();
  const meal = useMealCapture(date, () => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSaved();
  });
  const { data: frequentMeals = [] } = useFrequentMeals();
  const { moment, sheet, sheetOpen } = meal;
  const hidesTabBar = sheetOpen || moment === "preview" || moment === "analyzing";
  const reviewing = moment === "review";
  const keepsDockSpace = sheetOpen && (reviewing || moment === "capture");
  const heldDockSpace = keepsDockSpace ? (tabDock?.height ?? 0) : 0;
  const reachesBottom = !tabDock || (hidesTabBar && !heldDockSpace);
  const edges: Edge[] = reachesBottom ? ["bottom"] : [];

  const hideTabDock = tabDock?.onHide;
  useLayoutEffect(() => hideTabDock?.(hidesTabBar), [hideTabDock, hidesTabBar]);

  const allowsSwitcher = moment === "capture" && !sheetOpen;
  useLayoutEffect(() => onSwitcherAllowed?.(allowsSwitcher), [onSwitcherAllowed, allowsSwitcher]);

  function confirmDiscard() {
    Alert.alert("Descartar este prato?", "O que está na tela não foi salvo.", [
      { text: "Continuar editando", style: "cancel" },
      { text: "Descartar", style: "destructive", onPress: meal.startOver },
    ]);
  }

  function repeat({ items }: FrequentMeal) {
    void Haptics.selectionAsync();
    meal.repeatMeal(items);
  }

  function warnIfRefused(accepted: boolean) {
    if (!accepted) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }

  useEffect(() => {
    if (!focused || sheetOpen || moment === "capture") return;
    const goBack = {
      preview: meal.startOver,
      analyzing: meal.cancelAnalysis,
      review: confirmDiscard,
    }[moment];
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      goBack();
      return true;
    });
    return () => subscription.remove();
  });

  return (
    <View style={styles.root}>
      <SnowBackdrop />
      <SafeAreaView edges={reviewing ? ["top", ...edges] : edges} style={styles.root}>
        <View style={[styles.stage, { paddingBottom: heldDockSpace }]}>
          {reviewing ? (
            <MealReview
              photo={meal.photo}
              pastDayLabel={pastDayLabel}
              items={meal.items}
              source={meal.source}
              problem={sheetOpen ? null : meal.problem}
              saving={meal.saving}
              onChange={meal.changeItems}
              onAdd={meal.openAddition}
              onSave={() => warnIfRefused(meal.save())}
              onDiscard={confirmDiscard}
            />
          ) : null}
          {moment === "capture" ? (
            <CameraCapture
              header={
                <>
                  {onLeave && pastDayLabel ? (
                    <View style={styles.pastDay}>
                      <ScreenHeader
                        title="Registrar"
                        back={{ label: pastDayLabel, onPress: onLeave }}
                      />
                    </View>
                  ) : null}
                  {switcher}
                </>
              }
              problem={sheetOpen ? null : meal.problem}
              onPhoto={meal.choosePhoto}
              onProblem={meal.setProblem}
              onWrite={meal.openDescription}
            />
          ) : null}
          {moment === "preview" && meal.photo ? (
            <PhotoPreview
              photo={meal.photo}
              description={meal.description}
              problem={sheetOpen ? null : meal.problem}
              onDescribe={meal.describe}
              onAnalyze={meal.analyze}
              onRetake={meal.startOver}
              onLabel={meal.openLabel}
            />
          ) : null}
          {moment === "analyzing" ? (
            <AnalyzingMeal
              photo={meal.photo}
              description={meal.description}
              onCancel={meal.cancelAnalysis}
            />
          ) : null}
        </View>
      </SafeAreaView>
      {focused ? (
        <BottomSheet
          key={reviewing ? "adding" : "writing"}
          open={sheetOpen}
          onClose={meal.closeSheet}
          bottomSpace={sheet === "describe" ? spacing.sm : undefined}
        >
          {sheet === "ai-notice" ? (
            <AiNotice
              problem={meal.problem}
              accepting={meal.accepting}
              onAccept={meal.acceptAiAndAnalyze}
              onDecline={meal.openLabel}
            />
          ) : (
            <DescribeForm
              adding={meal.adding}
              description={meal.description}
              label={meal.label}
              entryMode={meal.entryMode}
              problem={meal.problem}
              busy={meal.saving || meal.estimatingAddition}
              frequentMeals={frequentMeals}
              onDescribe={meal.describe}
              onChangeLabel={meal.changeLabel}
              onChangeMode={meal.changeEntryMode}
              onAnalyze={meal.analyze}
              onSaveLabel={() => warnIfRefused(meal.saveLabel())}
              onRepeat={repeat}
            />
          )}
        </BottomSheet>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden" },
  stage: { flex: 1 },
  pastDay: { padding: spacing.sm, borderRadius: radius.md, backgroundColor: colors.background },
});
