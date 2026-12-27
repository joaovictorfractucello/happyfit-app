import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { requireActiveUser } from "../../middleware/require-active-user";
import { requireConsents } from "../../middleware/require-consents";
import { writeLimit } from "../../middleware/write-limit";
import { mealsController } from "./meals.controller";

export function createMealsRoutes() {
  const router = Router();
  router.use(authenticate, requireActiveUser);
  router.get("/frequent", mealsController.listFrequent);
  router.post("/", requireConsents, writeLimit, mealsController.create);
  router.patch("/:id", requireConsents, writeLimit, mealsController.update);
  router.delete("/:id", requireConsents, writeLimit, mealsController.remove);
  return router;
}
