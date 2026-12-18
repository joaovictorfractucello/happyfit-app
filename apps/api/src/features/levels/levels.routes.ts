import { Router } from "express";
import { authenticate, getAuth } from "../../middleware/authenticate";
import { requireActiveUser } from "../../middleware/require-active-user";
import { getLevels } from "./levels.service";

export function createLevelsRoutes() {
  const router = Router();
  router.use(authenticate, requireActiveUser);
  router.get("/", async (request, response) => {
    response.json(await getLevels(getAuth(request).user.id));
  });
  return router;
}
