import {
  ageOn,
  parseDayMonthYear,
  todayInReferenceZone,
  type Activity,
  type Goals,
  type Objective,
  type Sex,
} from "@happyfit/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler, Keyboard, StyleSheet } from "react-native";
import Animated, { FadeInLeft, FadeInRight } from "react-native-reanimated";
import { FormError } from "../../src/features/auth/AuthHeader";
import { accountQueryKey, useAccount, type Account } from "../../src/features/auth/account";
import { describeError } from "../../src/features/auth/auth-api";
import { ActivityIcon, ObjectiveIcon } from "../../src/features/goals/GoalIcons";
import { PlanCelebration } from "../../src/features/goals/PlanCelebration";
import { PlanReady } from "../../src/features/goals/PlanReady";
import { useHatched } from "../../src/features/hatch/hatch-store";
import { GuideScene } from "../../src/features/onboarding/GuideScene";
import { GuideTalk } from "../../src/features/onboarding/GuideTalk";
import { OptionCard } from "../../src/features/onboarding/OptionCard";
import { QuietLink } from "../../src/features/onboarding/QuietLink";
import { StepButton } from "../../src/features/onboarding/StepButton";
import { StepLayout } from "../../src/features/onboarding/StepLayout";
import { api } from "../../src/lib/api-client";
import { Field } from "../../src/ui/Field";
import { Ruler } from "../../src/ui/Ruler";
import { Screen } from "../../src/ui/Screen";
import { spacing } from "../../src/ui/theme";

const STEPS = [
  "intro",
  "objective",
  "sex",
  "activity",
  "halfway",
  "birth",
  "height",
  "weight",
  "celebration",
  "result",
] as const;
type StepName = (typeof STEPS)[number];
type QuestionStep = Exclude<StepName, "intro" | "halfway" | "celebration" | "result">;

const ANSWERED_BEFORE: Record<QuestionStep | "halfway", number> = {
  objective: 0,
  sex: 1,
  activity: 2,
  halfway: 3,
  birth: 3,
  height: 4,
  weight: 5,
};
const QUESTION_COUNT = 6;
const FULL_DATE_LENGTH = 10;
const GREETING = "Oi! Que bom te ver por aqui. Vou te acompanhar nessa jornada.";
const INVITE = "Vamos montar suas metas juntos? São só 6 perguntas rapidinhas.";
const INVITE_WITH_EGG =
  "Vamos montar suas metas juntos? São só 6 perguntas, e no final tem um presente para você!";
const MIN_ADULT_AGE = 18;
const MAX_AGE = 120;

const OBJECTIVES: { value: Objective; title: string; description: string }[] = [
  { value: "gain", title: "Ganhar massa", description: "Comer um pouco acima do que você gasta" },
  { value: "maintain", title: "Manter o peso", description: "Comer o que você gasta" },
  {
    value: "lose",
    title: "Perder gordura",
    description: "Comer um pouco abaixo do que você gasta",
  },
];
const SEXES: { value: Sex; title: string }[] = [
  { value: "male", title: "Masculino" },
  { value: "female", title: "Feminino" },
];
const ACTIVITIES: { value: Activity; title: string; description: string }[] = [
  { value: "low", title: "Leve", description: "Pouco ou nenhum exercício na semana" },
  {
    value: "moderate",
    title: "Moderada",
    description: "Treino de 3 a 5 vezes por semana",
  },
  {
    value: "high",
    title: "Intensa",
    description: "Treino quase todo dia ou trabalho pesado",
  },
];

const QUESTIONS: Record<QuestionStep, string> = {
  objective: "Qual é o seu objetivo?",
  sex: "Qual é o seu sexo? Ele muda o seu gasto de energia.",
  activity: "Como é a sua rotina?",
  birth: "Quando você nasceu? O HappyFit é só para maiores de 18.",
  height: "Arraste a régua até a sua altura.",
  weight: "Quanto você pesa? Pode ser aproximado.",
};

type ProfileBody = {
  birthDate: string;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  objective: Objective;
};

function maskBirthDate(text: string): string {
  const digits = text.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

function validateBirthDate(text: string): { birthDate: string } | { error: string } {
  const birthDate = parseDayMonthYear(text);
  if (!birthDate) return { error: "Digite a data completa, como 25/03/1995." };
  const age = ageOn(birthDate, todayInReferenceZone());
  if (age < MIN_ADULT_AGE) return { error: "O HappyFit é para maiores de 18 anos." };
  if (age > MAX_AGE) return { error: "Confira o ano de nascimento." };
  return { birthDate };
}

export default function GoalsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const account = useAccount();
  const hatched = useHatched(account.data?.id);
  const params = useLocalSearchParams<{ rehearsal?: string }>();
  const rehearsing = __DEV__ && params.rehearsal === "1";
  const eggPending = rehearsing || hatched.data === false;

  const [step, setStep] = useState<StepName>("intro");
  const [movingBack, setMovingBack] = useState(false);
  const [greeted, setGreeted] = useState(false);
  const [objective, setObjective] = useState<Objective | null>(null);
  const [sex, setSex] = useState<Sex | null>(null);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [birthText, setBirthText] = useState("");
  const [birthError, setBirthError] = useState<string | undefined>();
  const [birthAttempt, setBirthAttempt] = useState(0);
  const [heightCm, setHeightCm] = useState(170);
  const [weightKg, setWeightKg] = useState(70);
  const [goals, setGoals] = useState<Goals | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const stepIndex = STEPS.indexOf(step);

  function leave() {
    if (eggPending) router.replace("/hatch");
    else router.back();
  }

  function profileBody(): ProfileBody | null {
    const birth = validateBirthDate(birthText);
    if ("error" in birth || !objective || !sex || !activity) return null;
    return { birthDate: birth.birthDate, sex, heightCm, weightKg, activity, objective };
  }

  const suggest = useMutation({
    mutationFn: (body: ProfileBody) => api.post<{ goals: Goals }>("/me/profile/suggest", body),
    onSuccess: (result) => {
      setGoals(result.goals);
      goTo("celebration");
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    onError: (error) => setFormError(describeError(error)),
  });

  const save = useMutation({
    mutationFn: (body: ProfileBody) => api.patch<Account>("/me/profile", body),
    onSuccess: (updated) => {
      queryClient.setQueryData(accountQueryKey, updated);
      leave();
    },
    onError: (error) => setFormError(describeError(error)),
  });

  function goTo(target: StepName) {
    setFormError(null);
    setMovingBack(STEPS.indexOf(target) < stepIndex);
    setStep(target);
  }

  function goBack() {
    if (suggest.isPending || save.isPending) return;
    if (stepIndex > 0) goTo(STEPS[stepIndex - 1] as StepName);
    else if (greeted) setGreeted(false);
    else router.back();
  }

  function next() {
    goTo(STEPS[stepIndex + 1] as StepName);
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (stepIndex === 0 && !greeted) return false;
      goBack();
      return true;
    });
    return () => subscription.remove();
  });

  function choose<T>(setter: (value: T) => void, value: T) {
    void Haptics.selectionAsync();
    setter(value);
  }

  function changeBirthText(text: string) {
    const masked = maskBirthDate(text);
    setBirthText(masked);
    if (masked.length === FULL_DATE_LENGTH) Keyboard.dismiss();
  }

  function submitBirthDate() {
    const birth = validateBirthDate(birthText);
    if ("error" in birth) {
      setBirthError(birth.error);
      setBirthAttempt((current) => current + 1);
      return;
    }
    setBirthError(undefined);
    next();
  }

  function seeGoals() {
    const body = profileBody();
    if (body) suggest.mutate(body);
  }

  function saveGoals() {
    if (rehearsing) return leave();
    const body = profileBody();
    if (body) save.mutate(body);
  }

  if (hatched.isPending) return <Screen>{null}</Screen>;

  if (step === "intro") {
    return (
      <GuideScene
        pose="waving"
        text={greeted ? (eggPending ? INVITE_WITH_EGG : INVITE) : GREETING}
        onBack={goBack}
        onSkip={leave}
        action={
          <StepButton
            label={greeted ? "Vamos lá" : "Continuar"}
            onPress={greeted ? next : () => setGreeted(true)}
          />
        }
      />
    );
  }

  if (step === "celebration") {
    return (
      <PlanCelebration
        onBack={goBack}
        action={<StepButton label="Ver meu plano" onPress={next} />}
      />
    );
  }

  if (step === "result") {
    if (!goals) return null;
    return (
      <PlanReady
        goals={goals}
        onBack={goBack}
        action={
          <>
            <FormError message={formError} />
            <StepButton
              label={eggPending ? "Receber meu presente" : "Usar essas metas"}
              onPress={saveGoals}
              loading={save.isPending}
            />
            <QuietLink label="Refazer as perguntas" onPress={() => goTo("objective")} />
          </>
        }
      />
    );
  }

  const progress = { current: ANSWERED_BEFORE[step], total: QUESTION_COUNT };

  if (step === "halfway") {
    return (
      <GuideScene
        pose="pointing"
        text="Metade do caminho! Agora só faltam idade e medidas."
        progress={progress}
        onBack={goBack}
        onSkip={leave}
        action={<StepButton label="Continuar" onPress={next} />}
      />
    );
  }

  const action = {
    objective: <StepButton label="Continuar" onPress={next} disabled={!objective} />,
    sex: <StepButton label="Continuar" onPress={next} disabled={!sex} />,
    activity: <StepButton label="Continuar" onPress={next} disabled={!activity} />,
    birth: <StepButton label="Continuar" onPress={submitBirthDate} disabled={!birthText} />,
    height: <StepButton label="Continuar" onPress={next} />,
    weight: (
      <>
        <FormError message={formError} />
        <StepButton label="Ver minhas metas" onPress={seeGoals} loading={suggest.isPending} />
      </>
    ),
  }[step];

  return (
    <StepLayout progress={progress} onBack={goBack} onSkip={leave} action={action}>
      <GuideTalk pose="thinking" text={QUESTIONS[step]} />

      <Animated.View
        key={step}
        entering={(movingBack ? FadeInLeft : FadeInRight).duration(220)}
        style={styles.answers}
      >
        {step === "objective" &&
          OBJECTIVES.map((option) => (
            <OptionCard
              key={option.value}
              title={option.title}
              description={option.description}
              icon={<ObjectiveIcon objective={option.value} />}
              selected={objective === option.value}
              onPress={() => choose(setObjective, option.value)}
            />
          ))}

        {step === "sex" &&
          SEXES.map((option) => (
            <OptionCard
              key={option.value}
              title={option.title}
              selected={sex === option.value}
              onPress={() => choose(setSex, option.value)}
            />
          ))}

        {step === "activity" &&
          ACTIVITIES.map((option) => (
            <OptionCard
              key={option.value}
              title={option.title}
              description={option.description}
              icon={<ActivityIcon activity={option.value} />}
              selected={activity === option.value}
              onPress={() => choose(setActivity, option.value)}
            />
          ))}

        {step === "birth" && (
          <Field
            label="Data de nascimento"
            placeholder="dd/mm/aaaa"
            value={birthText}
            onChangeText={changeBirthText}
            keyboardType="number-pad"
            maxLength={FULL_DATE_LENGTH}
            returnKeyType="next"
            onSubmitEditing={submitBirthDate}
            shakeOn={birthAttempt}
            error={birthError}
          />
        )}

        {step === "height" && (
          <Ruler value={heightCm} min={100} max={250} unit="cm" onChange={setHeightCm} />
        )}

        {step === "weight" && (
          <Ruler value={weightKg} min={25} max={350} unit="kg" onChange={setWeightKg} />
        )}
      </Animated.View>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  answers: { gap: spacing.sm + 4 },
});
