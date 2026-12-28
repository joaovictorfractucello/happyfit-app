import express from "express";
import helmet from "helmet";
import type { Deps } from "./deps";
import { createAnalysisRoutes } from "./features/analysis/analysis.routes";
import { createAuthRoutes } from "./features/auth/auth.routes";
import { createAuthService } from "./features/auth/auth.service";
import { createBodyRoutes } from "./features/body/body.routes";
import { createDaysRoutes } from "./features/days/days.routes";
import { createLegalRoutes } from "./features/legal/legal.routes";
import { createLevelsRoutes } from "./features/levels/levels.routes";
import { createMealsRoutes } from "./features/meals/meals.routes";
import { createMeRoutes } from "./features/me/me.routes";
import { createVersionRoutes } from "./features/version/version.routes";
import { errorHandler, notFoundHandler } from "./middleware/error-handler";

export function createApp(deps: Deps) {
  const authService = createAuthService(deps);
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          styleSrc: ["'unsafe-inline'"],
          formAction: ["'self'"],
          frameAncestors: ["'none'"],
          baseUri: ["'none'"],
        },
      },
    }),
  );
  app.use((_request, response, next) => {
    response.setHeader("Cache-Control", "no-store");
    next();
  });
  // Before the global parser: photos need a larger body limit, applied only after authentication.
  app.use("/analysis", createAnalysisRoutes(deps.mealEstimator));
  app.use(express.json({ limit: "100kb" }));

  app.use("/auth", createAuthRoutes(authService));
  app.use("/me", createMeRoutes(authService));
  app.use("/days", createDaysRoutes());
  app.use("/body", createBodyRoutes());
  app.use("/meals", createMealsRoutes());
  app.use("/levels", createLevelsRoutes());
  app.use("/version", createVersionRoutes());
  app.use(createLegalRoutes());

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
