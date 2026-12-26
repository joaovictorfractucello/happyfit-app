import type { AnalysisResult, CreateMealInput } from "@happyfit/shared";
import { useState } from "react";
import { useAccount } from "../auth/account";
import { describeError } from "../auth/auth-api";
import { useAcceptAi, useAnalyzeMeal } from "./analysis-api";
import { checkDraft, draftFromEstimate, emptyDraftItem, type DraftItem } from "./meal-draft";
import { useCreateMeal } from "./meals-api";
import type { MealPhoto } from "./photo";

type Moment = "capture" | "preview" | "analyzing" | "review";
type Sheet = "describe" | "ai-notice";

const NO_FOOD_MESSAGE = "Não identifiquei comida. Tente outra foto ou descreva o prato.";

export function useMealCapture(date: string, onSaved: () => void) {
  const account = useAccount();
  const analyzeMeal = useAnalyzeMeal();
  const acceptAi = useAcceptAi();
  const createMeal = useCreateMeal(date);
  const [moment, setMoment] = useState<Moment>("capture");
  const [sheet, setSheet] = useState<Sheet>("describe");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [photo, setPhoto] = useState<MealPhoto | null>(null);
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<DraftItem[]>([]);
  const [source, setSource] = useState<CreateMealInput["source"]>("manual");
  const [problem, setProblem] = useState<string | null>(null);

  function openSheet(next: Sheet) {
    setSheet(next);
    setSheetOpen(true);
  }

  function startOver() {
    setMoment("capture");
    setSheetOpen(false);
    setPhoto(null);
    setDescription("");
    setItems([]);
    setProblem(null);
  }

  function review(nextItems: DraftItem[], nextSource: CreateMealInput["source"]) {
    setItems(nextItems);
    setSource(nextSource);
    setProblem(null);
    setSheetOpen(false);
    setMoment("review");
  }

  function returnToInput(message: string | null) {
    setProblem(message);
    setMoment(photo ? "preview" : "capture");
    if (!photo) openSheet("describe");
  }

  function finishAnalysis({ items: estimated }: AnalysisResult) {
    if (estimated.length === 0) return returnToInput(NO_FOOD_MESSAGE);
    review(draftFromEstimate(estimated), photo ? "photo" : "text");
  }

  function sendToAi() {
    setProblem(null);
    setSheetOpen(false);
    setMoment("analyzing");
    analyzeMeal.mutate(
      { photo: photo?.base64, text: description.trim() || undefined },
      {
        onSuccess: finishAnalysis,
        onError: (error) => returnToInput(describeError(error)),
      },
    );
  }

  function analyze() {
    if (!photo && description.trim() === "") return setProblem("Escreva o que você comeu.");
    setProblem(null);
    if (account.data?.consents.includes("AI")) return sendToAi();
    openSheet("ai-notice");
  }

  function save() {
    const check = checkDraft(items);
    if (!check.ok) {
      setProblem(check.message);
      return false;
    }
    createMeal.mutate(
      { source, items: check.items },
      {
        onSuccess: () => {
          startOver();
          onSaved();
        },
        onError: (error) => setProblem(describeError(error)),
      },
    );
    return true;
  }

  return {
    moment,
    sheet,
    sheetOpen,
    photo,
    description,
    items,
    source,
    problem,
    saving: createMeal.isPending,
    accepting: acceptAi.isPending,
    startOver,
    analyze,
    save,
    setProblem,
    describe: setDescription,
    changeItems: (nextItems: DraftItem[]) => {
      setProblem(null);
      setItems(nextItems);
    },
    choosePhoto: (nextPhoto: MealPhoto) => {
      setPhoto(nextPhoto);
      setDescription("");
      setProblem(null);
      setMoment("preview");
    },
    openDescription: () => {
      setProblem(null);
      openSheet("describe");
    },
    closeSheet: () => {
      acceptAi.reset();
      setProblem(null);
      setSheetOpen(false);
    },
    typeValues: () => review([emptyDraftItem()], "manual"),
    acceptAiAndAnalyze: () =>
      acceptAi.mutate(undefined, {
        onSuccess: sendToAi,
        onError: (error) => setProblem(describeError(error)),
      }),
    cancelAnalysis: () => {
      analyzeMeal.reset();
      returnToInput(null);
    },
  };
}
