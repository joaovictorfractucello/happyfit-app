import express, { Router } from "express";
import type { MealEstimator } from "../../lib/meal-estimator";
import { analysisLimit } from "../../middleware/analysis-limit";
import { authenticate } from "../../middleware/authenticate";
import { requireActiveUser } from "../../middleware/require-active-user";
import { requireAnalysisConsents } from "../../middleware/require-consents";
import { createAnalysisController } from "./analysis.controller";
import { createAnalysisService } from "./analysis.service";

export function createAnalysisRoutes(mealEstimator: MealEstimator) {
  const controller = createAnalysisController(createAnalysisService(mealEstimator));
  const router = Router();
  router.use(authenticate, requireActiveUser);
  router.get("/", controller.getQuota);
  router.post(
    "/",
    requireAnalysisConsents,
    analysisLimit,
    express.json({ limit: "3mb" }),
    controller.analyze,
  );
  return router;
}
