import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { requireActiveUser } from "../../middleware/require-active-user";
import { requireConsents } from "../../middleware/require-consents";
import { writeLimit } from "../../middleware/write-limit";
import { mealsController } from "./meals.controller";

export function createMealsRoutes() {
  const router = Router();
  router.use(authenticate, requireActiveUser, requireConsents, writeLimit);
  router.post("/", mealsController.create);
  router.patch("/:id", mealsController.update);
  router.delete("/:id", mealsController.remove);
  return router;
}
