import {
  MAX_MEAL_ITEMS,
  type AnalysisResult,
  type MealItemInput,
  type MealSource,
} from "@happyfit/shared";
import { useState } from "react";
import { useAccount } from "../auth/account";
import { describeError } from "../auth/auth-api";
import { useAcceptAi, useAnalyzeMeal } from "./analysis-api";
import {
  checkDraft,
  draftFromItems,
  draftFromLabel,
  EMPTY_LABEL,
  type DraftItem,
  type LabelValues,
} from "./meal-draft";
import { useCreateMeal } from "./meals-api";
import type { MealPhoto } from "./photo";

type Moment = "capture" | "preview" | "analyzing" | "review";
type Sheet = "describe" | "ai-notice";
export type EntryMode = "ai" | "label" | "repeat";

const NO_FOOD_MESSAGE = "Não identifiquei comida. Tente outra foto ou descreva o prato.";
const NO_ADDITION_MESSAGE = "Não identifiquei comida. Escreva de outro jeito.";

export function useMealCapture(date: string, onSaved: () => void) {
  const account = useAccount();
  const analyzeMeal = useAnalyzeMeal();
  const analyzeAddition = useAnalyzeMeal();
  const acceptAi = useAcceptAi();
  const createMeal = useCreateMeal(date);
  const [moment, setMoment] = useState<Moment>("capture");
  const [sheet, setSheet] = useState<Sheet>("describe");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [photo, setPhoto] = useState<MealPhoto | null>(null);
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<DraftItem[]>([]);
  const [source, setSource] = useState<MealSource>("manual");
  const [label, setLabel] = useState<LabelValues>(EMPTY_LABEL);
  const [entryMode, setEntryMode] = useState<EntryMode>("ai");
  const [problem, setProblem] = useState<string | null>(null);
  const adding = moment === "review";

  function openSheet(next: Sheet) {
    setSheet(next);
    setSheetOpen(true);
  }

  function clearEntry() {
    setDescription("");
    setLabel(EMPTY_LABEL);
    setEntryMode("ai");
    setProblem(null);
  }

  function startOver() {
    setMoment("capture");
    setSheetOpen(false);
    setPhoto(null);
    setItems([]);
    clearEntry();
  }

  function review(nextItems: DraftItem[], nextSource: MealSource) {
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
    review(draftFromItems(estimated), photo ? "photo" : "text");
  }

  function addItems(added: DraftItem[]) {
    if (items.length + added.length > MAX_MEAL_ITEMS) {
      return setProblem(`Um prato tem no máximo ${MAX_MEAL_ITEMS} alimentos.`);
    }
    setItems([...items, ...added]);
    setSheetOpen(false);
    clearEntry();
  }

  function estimateAddition() {
    setProblem(null);
    openSheet("describe");
    analyzeAddition.mutate(
      { text: description.trim() },
      {
        onSuccess: ({ items: estimated }) =>
          estimated.length === 0
            ? setProblem(NO_ADDITION_MESSAGE)
            : addItems(draftFromItems(estimated)),
        onError: (error) => setProblem(describeError(error)),
      },
    );
  }

  function estimateMeal() {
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

  const sendToAi = adding ? estimateAddition : estimateMeal;

  function analyze() {
    const needsText = adding || !photo;
    if (needsText && description.trim() === "") return setProblem("Escreva o que você comeu.");
    setProblem(null);
    if (account.data?.consents.includes("AI")) return sendToAi();
    openSheet("ai-notice");
  }

  function store(draft: DraftItem[], mealSource: MealSource) {
    const check = checkDraft(draft);
    if (!check.ok) {
      setProblem(check.message);
      return false;
    }
    createMeal.mutate(
      { source: mealSource, items: check.items },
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

  function saveLabel() {
    const draft = draftFromLabel(description.trim(), label);
    if (!adding) return store(draft, "manual");
    const check = checkDraft(draft);
    if (check.ok) addItems(draft);
    else setProblem(check.message);
    return check.ok;
  }

  return {
    moment,
    sheet,
    sheetOpen,
    photo,
    description,
    items,
    source,
    label,
    entryMode,
    adding,
    estimatingAddition: analyzeAddition.isPending,
    problem,
    saving: createMeal.isPending,
    accepting: acceptAi.isPending,
    startOver,
    analyze,
    save: () => store(items, source),
    saveLabel,
    setProblem,
    describe: setDescription,
    changeLabel: setLabel,
    changeEntryMode: (mode: EntryMode) => {
      setProblem(null);
      setEntryMode(mode);
    },
    openLabel: () => {
      if (moment === "preview") startOver();
      setProblem(null);
      setEntryMode("label");
      openSheet("describe");
    },
    openAddition: () => {
      clearEntry();
      openSheet("describe");
    },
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
      setEntryMode("ai");
      openSheet("describe");
    },
    closeSheet: () => {
      acceptAi.reset();
      analyzeAddition.reset();
      setProblem(null);
      setSheetOpen(false);
    },
    repeatMeal: (repeated: MealItemInput[]) => review(draftFromItems(repeated), "repeat"),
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
