import { Router } from "express";
import { env } from "../../config/env";

export function createVersionRoutes() {
  const router = Router();
  router.get("/", (_request, response) => {
    response.json({ latest: env.appLatestVersion, minimum: env.appMinVersion });
  });
  return router;
}
