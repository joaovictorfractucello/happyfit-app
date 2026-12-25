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
import { useRouter } from "expo-router";
import { useState, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { FormError } from "../../src/features/auth/AuthHeader";
import { accountQueryKey, useAccount, type Account } from "../../src/features/auth/account";
import { describeError } from "../../src/features/auth/auth-api";
import { ActivityIcon, ObjectiveIcon } from "../../src/features/goals/GoalIcons";
import { useHatched } from "../../src/features/hatch/hatch-store";
import { api } from "../../src/lib/api-client";
import { Button } from "../../src/ui/Button";
import { Field } from "../../src/ui/Field";
import { BackButton } from "../../src/ui/IconButton";
import { OptionCard } from "../../src/ui/OptionCard";
import { ProgressBar } from "../../src/ui/ProgressBar";
import { Ruler } from "../../src/ui/Ruler";
import { Screen } from "../../src/ui/Screen";
import { TextLink } from "../../src/ui/TextLink";
import { colors, fonts, spacing } from "../../src/ui/theme";

const STEPS = [
  "intro",
  "objective",
  "sex",
  "activity",
  "birth",
  "height",
  "weight",
  "result",
] as const;
type StepName = (typeof STEPS)[number];
type QuestionStep = Exclude<StepName, "intro" | "result">;

const QUESTION_COUNT = 6;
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
const ACTIVITIES: { value: Activity; level: 1 | 2 | 3; title: string; description: string }[] = [
  { value: "low", level: 1, title: "Leve", description: "Pouco ou nenhum exercício na semana" },
  {
    value: "moderate",
    level: 2,
    title: "Moderada",
    description: "Treino de 3 a 5 vezes por semana",
  },
  {
    value: "high",
    level: 3,
    title: "Intensa",
    description: "Treino quase todo dia ou trabalho pesado",
  },
];

const QUESTIONS: Record<QuestionStep, { title: string; hint?: string }> = {
  objective: { title: "Qual é o seu objetivo?" },
  sex: { title: "Qual é o seu sexo?", hint: "Muda o cálculo do seu gasto de energia." },
  activity: { title: "Como é a sua rotina?" },
  birth: { title: "Quando você nasceu?", hint: "Só maiores de 18 anos podem usar o HappyFit." },
  height: { title: "Qual é a sua altura?", hint: "Arraste a régua." },
  weight: { title: "Quanto você pesa?", hint: "Pode ser aproximado." },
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
  const eggPending = hatched.data === false;

  const [step, setStep] = useState<StepName>("intro");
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
      setStep("result");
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

  function goBack() {
    setFormError(null);
    if (stepIndex === 0) router.back();
    else setStep(STEPS[stepIndex - 1] as StepName);
  }

  function next() {
    setFormError(null);
    setStep(STEPS[stepIndex + 1] as StepName);
  }

  function choose<T>(setter: (value: T) => void, value: T) {
    setter(value);
    next();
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
    const body = profileBody();
    if (body) save.mutate(body);
  }

  if (hatched.isPending) return <Screen>{null}</Screen>;

  if (step === "intro") {
    return (
      <StepLayout onBack={goBack} onSkip={leave} action={<Button label="Começar" onPress={next} />}>
        <Text style={styles.headline}>Vamos montar suas metas</Text>
        <Text style={styles.lead}>
          {eggPending
            ? "Seis perguntas rápidas e eu calculo tudo para você. No final, tem um presente esperando."
            : "Seis perguntas rápidas e eu calculo tudo para você."}
        </Text>
      </StepLayout>
    );
  }

  if (step === "result" && goals) {
    return (
      <StepLayout
        progress={QUESTION_COUNT}
        onBack={goBack}
        action={
          <>
            <FormError message={formError} />
            <Button
              label={eggPending ? "Receber meu ovo" : "Usar essas metas"}
              onPress={saveGoals}
              loading={save.isPending}
            />
            <TextLink label="Refazer as perguntas" onPress={() => setStep("objective")} />
          </>
        }
      >
        <Text style={styles.caption}>Suas metas por dia</Text>
        <Text style={styles.kcal}>
          {goals.kcal}
          <Text style={styles.kcalUnit}> kcal</Text>
        </Text>
        <GoalsSummary goals={goals} />
      </StepLayout>
    );
  }

  const question = QUESTIONS[step as QuestionStep];
  const action =
    step === "birth" ? (
      <Button label="Continuar" onPress={submitBirthDate} />
    ) : step === "height" ? (
      <Button label="Continuar" onPress={next} />
    ) : step === "weight" ? (
      <>
        <FormError message={formError} />
        <Button label="Ver minhas metas" onPress={seeGoals} loading={suggest.isPending} />
      </>
    ) : null;

  return (
    <StepLayout progress={stepIndex - 1} onBack={goBack} onSkip={leave} action={action}>
      <Text style={styles.question}>{question.title}</Text>
      {question.hint ? <Text style={styles.hint}>{question.hint}</Text> : null}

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
            icon={<ActivityIcon level={option.level} />}
            selected={activity === option.value}
            onPress={() => choose(setActivity, option.value)}
          />
        ))}

      {step === "birth" && (
        <Field
          label="Data de nascimento"
          placeholder="dd/mm/aaaa"
          value={birthText}
          onChangeText={(text) => setBirthText(maskBirthDate(text))}
          keyboardType="number-pad"
          maxLength={10}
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
    </StepLayout>
  );
}

type StepLayoutProps = {
  children: ReactNode;
  action: ReactNode;
  onBack: () => void;
  onSkip?: () => void;
  progress?: number;
};

function StepLayout({ children, action, onBack, onSkip, progress }: StepLayoutProps) {
  return (
    <Screen>
      <View style={styles.topBar}>
        <BackButton onPress={onBack} />
        <View style={styles.progress}>
          {progress !== undefined ? (
            <ProgressBar current={progress} total={QUESTION_COUNT} />
          ) : null}
        </View>
        <View style={styles.skipSlot}>
          {onSkip ? <TextLink label="Pular" onPress={onSkip} /> : null}
        </View>
      </View>
      <View style={styles.body}>{children}</View>
      <View style={styles.action}>{action}</View>
    </Screen>
  );
}

function GoalsSummary({ goals }: { goals: Goals }) {
  const macros: [string, number][] = [
    ["Proteína", goals.proteinG],
    ["Carboidrato", goals.carbsG],
    ["Gordura", goals.fatG],
  ];
  return (
    <View style={styles.summary}>
      <View style={styles.macros}>
        {macros.map(([label, grams]) => (
          <View key={label} style={styles.macro}>
            <Text style={styles.macroValue}>{grams} g</Text>
            <Text style={styles.macroLabel}>{label}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.water}>Água: {goals.waterMl} ml por dia</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginTop: -spacing.sm },
  progress: { flex: 1 },
  skipSlot: { minWidth: 56, alignItems: "flex-end" },
  body: { flex: 1, justifyContent: "center", gap: spacing.md },
  action: { gap: spacing.sm, minHeight: 52, paddingBottom: spacing.md },
  headline: {
    fontFamily: fonts.extraBold,
    fontSize: 30,
    lineHeight: 36,
    textAlign: "center",
    color: colors.text,
  },
  lead: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    color: colors.textMuted,
  },
  question: { fontFamily: fonts.extraBold, fontSize: 26, textAlign: "center", color: colors.text },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 14,
    textAlign: "center",
    color: colors.textMuted,
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
  },
  caption: { fontFamily: fonts.medium, fontSize: 15, textAlign: "center", color: colors.textMuted },
  kcal: {
    fontFamily: fonts.extraBold,
    fontSize: 52,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
    color: colors.brand,
  },
  kcalUnit: { fontFamily: fonts.bold, fontSize: 20, color: colors.textMuted },
  summary: { gap: spacing.md },
  macros: { flexDirection: "row", justifyContent: "space-around" },
  macro: { alignItems: "center", gap: 2 },
  macroValue: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  macroLabel: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  water: { fontFamily: fonts.medium, fontSize: 15, textAlign: "center", color: colors.water },
});
