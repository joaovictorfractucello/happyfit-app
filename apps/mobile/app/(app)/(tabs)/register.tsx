import * as Haptics from "expo-haptics";
import { useIsFocused, useNavigation, useRouter } from "expo-router";
import { useEffect, useLayoutEffect } from "react";
import { Alert, BackHandler, StyleSheet, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { DayHeader } from "../../../src/features/day/DayHeader";
import { useSelectedDay } from "../../../src/features/day/selected-day";
import { AiNotice } from "../../../src/features/meals/AiNotice";
import { AnalyzingMeal } from "../../../src/features/meals/AnalyzingMeal";
import { CameraCapture } from "../../../src/features/meals/CameraCapture";
import { DescribeForm } from "../../../src/features/meals/DescribeForm";
import { MealReview } from "../../../src/features/meals/MealReview";
import { PhotoPreview } from "../../../src/features/meals/PhotoPreview";
import { useMealCapture } from "../../../src/features/meals/useMealCapture";
import { BottomSheet } from "../../../src/ui/BottomSheet";
import { SnowBackdrop } from "../../../src/ui/SnowBackdrop";
import { tabDockHeight } from "../../../src/ui/TabBar";
import { spacing } from "../../../src/ui/theme";

export default function RegisterScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { date, markMealSaved } = useSelectedDay();
  const meal = useMealCapture(date, () => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    markMealSaved();
    router.navigate("/");
  });
  const { moment, sheet, sheetOpen } = meal;
  const hidesTabBar = sheetOpen || moment === "preview" || moment === "analyzing";
  const heldDockSpace = sheetOpen && moment === "capture" ? tabDockHeight(insets) : 0;

  useLayoutEffect(() => {
    navigation.setOptions({ tabBarStyle: hidesTabBar ? { display: "none" } : undefined });
  }, [navigation, hidesTabBar]);

  function confirmDiscard() {
    Alert.alert("Descartar este prato?", "O que está na tela não foi salvo.", [
      { text: "Continuar editando", style: "cancel" },
      { text: "Descartar", style: "destructive", onPress: meal.startOver },
    ]);
  }

  function save() {
    if (!meal.save()) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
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
      {moment === "review" ? (
        <SafeAreaView edges={["top"]} style={styles.root}>
          <MealReview
            items={meal.items}
            estimated={meal.source !== "manual"}
            problem={meal.problem}
            saving={meal.saving}
            onChange={meal.changeItems}
            onSave={save}
            onDiscard={confirmDiscard}
          />
        </SafeAreaView>
      ) : (
        <>
          <SafeAreaView
            edges={hidesTabBar && !heldDockSpace ? ["top", "bottom"] : ["top"]}
            style={styles.root}
          >
            <View style={[styles.stage, { paddingBottom: heldDockSpace }]}>
              <DayHeader title="Registrar" />
              {moment === "capture" ? (
                <CameraCapture
                  problem={sheetOpen ? null : meal.problem}
                  onPhoto={meal.choosePhoto}
                  onProblem={meal.setProblem}
                  onWrite={meal.openDescription}
                  onType={meal.typeValues}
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
                  onTypeValues={meal.typeValues}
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
            <BottomSheet open={sheetOpen} onClose={meal.closeSheet}>
              {sheet === "ai-notice" ? (
                <AiNotice
                  problem={meal.problem}
                  accepting={meal.accepting}
                  onAccept={meal.acceptAiAndAnalyze}
                  onTypeValues={meal.typeValues}
                />
              ) : (
                <DescribeForm
                  description={meal.description}
                  problem={meal.problem}
                  onDescribe={meal.describe}
                  onAnalyze={meal.analyze}
                  onTypeValues={meal.typeValues}
                />
              )}
            </BottomSheet>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden" },
  stage: { flex: 1, gap: spacing.md, paddingHorizontal: spacing.lg - 4, paddingTop: spacing.md },
});
