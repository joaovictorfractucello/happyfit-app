import { Router } from "express";
import { env } from "../../config/env";
import { privacyPolicy, termsOfUse } from "./legal-content";
import { renderLegalPage } from "./legal.pages";

export function createLegalRoutes() {
  const router = Router();
  router.get("/privacy", (_request, response) => {
    response.type("html").send(renderLegalPage(privacyPolicy(env.privacyContact)));
  });
  router.get("/terms", (_request, response) => {
    response.type("html").send(renderLegalPage(termsOfUse(env.privacyContact)));
  });
  return router;
}
