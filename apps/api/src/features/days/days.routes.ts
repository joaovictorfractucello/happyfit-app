import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { requireActiveUser } from "../../middleware/require-active-user";
import { requireConsents } from "../../middleware/require-consents";
import { writeLimit } from "../../middleware/write-limit";
import { daysController } from "./days.controller";

export function createDaysRoutes() {
  const router = Router();
  router.use(authenticate, requireActiveUser);
  router.get("/", daysController.list);
  router.get("/:date", daysController.get);
  router.patch("/:date", requireConsents, writeLimit, daysController.update);
  return router;
}
