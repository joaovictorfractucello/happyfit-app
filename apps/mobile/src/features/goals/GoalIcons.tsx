import type { Activity, Objective } from "@happyfit/shared";
import { colors } from "../../ui/theme";
import { Glyph, type GlyphName } from "../home/HomeIcons";

const ICON_SIZE = 44;

type GoalIcon = { name: GlyphName; color: string };

const OBJECTIVE_ICONS: Record<Objective, GoalIcon> = {
  gain: { name: "barbell", color: colors.protein },
  maintain: { name: "scale", color: colors.water },
  lose: { name: "flame", color: colors.food },
};

const ACTIVITY_ICONS: Record<Activity, GoalIcon> = {
  low: { name: "walk", color: colors.water },
  moderate: { name: "run", color: colors.carbs },
  high: { name: "bolt", color: colors.food },
};

export function ObjectiveIcon({ objective }: { objective: Objective }) {
  return <Glyph {...OBJECTIVE_ICONS[objective]} size={ICON_SIZE} />;
}

export function ActivityIcon({ activity }: { activity: Activity }) {
  return <Glyph {...ACTIVITY_ICONS[activity]} size={ICON_SIZE} />;
}
