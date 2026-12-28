import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { requireActiveUser } from "../../middleware/require-active-user";
import { requireConsents } from "../../middleware/require-consents";
import { writeLimit } from "../../middleware/write-limit";
import type { AuthService } from "../auth/auth.service";
import { createMeController } from "./me.controller";

export function createMeRoutes(authService: AuthService) {
  const controller = createMeController(authService);
  const router = Router();

  router.use(authenticate);
  router.get("/", controller.get);
  router.patch("/", requireActiveUser, writeLimit, controller.updateName);
  router.get("/export", controller.exportData);
  router.delete("/", controller.deleteAccount);
  router.post("/password", requireActiveUser, controller.changePassword);
  router.post("/consents", requireActiveUser, writeLimit, controller.recordConsents);
  router.delete("/consents/ai", writeLimit, controller.withdrawAiConsent);
  router.post("/profile/suggest", requireActiveUser, controller.suggestGoals);
  router.patch(
    "/profile",
    requireActiveUser,
    requireConsents,
    writeLimit,
    controller.updateProfile,
  );

  return router;
}
