import {
  roundToTenth,
  todayInReferenceZone,
  type AnalysisInput,
  type AnalysisResult,
  type MealItemInput,
} from "@happyfit/shared";
import type { User } from "../../generated/prisma/client";
import { AiUnavailableError } from "../../lib/errors";
import type { MealEstimator } from "../../lib/meal-estimator";
import { readPhoto } from "../../lib/photo";
import { getQuota, giveBackAnalysis, reserveAnalysis } from "./analysis-quota";

type AnalysisOutcome = {
  outcome: "estimated" | "no_food" | "failed";
  reason?: string;
  providerStatus?: number;
};

function logAnalysis(userId: string, startedAt: number, outcome: AnalysisOutcome) {
  if (process.env.NODE_ENV === "test") return;
  const durationMs = Date.now() - startedAt;
  console.info(JSON.stringify({ type: "analysis", userId, durationMs, ...outcome }));
}

function describeFailure(error: unknown): AnalysisOutcome {
  if (!(error instanceof AiUnavailableError)) return { outcome: "failed", reason: "internal" };
  return { outcome: "failed", reason: error.reason, providerStatus: error.providerStatus };
}

function roundItem(item: MealItemInput): MealItemInput {
  return {
    name: item.name,
    grams: Math.round(item.grams),
    kcal: Math.round(item.kcal),
    proteinG: roundToTenth(item.proteinG),
    carbsG: roundToTenth(item.carbsG),
    fatG: roundToTenth(item.fatG),
  };
}

export function createAnalysisService(mealEstimator: MealEstimator) {
  return {
    getQuota: (user: User, now = new Date()) => getQuota(user, todayInReferenceZone(now)),

    async analyze(user: User, input: AnalysisInput, now = new Date()): Promise<AnalysisResult> {
      const photo = input.photo === undefined ? undefined : readPhoto(input.photo);
      const date = todayInReferenceZone(now);
      const quota = await reserveAnalysis(user, date);
      const startedAt = Date.now();
      try {
        const items = await mealEstimator.estimate({ photo, text: input.text });
        logAnalysis(user.id, startedAt, { outcome: items.length > 0 ? "estimated" : "no_food" });
        return { items: items.map(roundItem), ...quota };
      } catch (error) {
        await giveBackAnalysis(user.id, date);
        logAnalysis(user.id, startedAt, describeFailure(error));
        throw error;
      }
    },
  };
}

export type AnalysisService = ReturnType<typeof createAnalysisService>;
