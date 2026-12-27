import { Redirect, useRouter } from "expo-router";
import { usePastDay } from "../../../../src/features/day/past-day";
import { RegisterMeal } from "../../../../src/features/meals/RegisterMeal";

export default function PastDayMealScreen() {
  const router = useRouter();
  const pastDay = usePastDay();
  if (!pastDay?.editable) return <Redirect href="/progress" />;

  const returnToDay = () =>
    router.dismissTo({ pathname: "/day/[date]", params: { date: pastDay.date } });

  return (
    <RegisterMeal
      date={pastDay.date}
      pastDayLabel={`${pastDay.title} · ${pastDay.subtitle}`}
      onSaved={returnToDay}
      onLeave={returnToDay}
    />
  );
}
