import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { requireActiveUser } from "../../middleware/require-active-user";
import { requireConsents } from "../../middleware/require-consents";
import { writeLimit } from "../../middleware/write-limit";
import { bodyController } from "./body.controller";

export function createBodyRoutes() {
  const router = Router();
  router.use(authenticate, requireActiveUser);
  router.get("/", bodyController.list);
  router.put("/:date", requireConsents, writeLimit, bodyController.save);
  return router;
}
