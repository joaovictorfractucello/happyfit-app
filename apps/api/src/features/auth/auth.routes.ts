import { Router, urlencoded } from "express";
import { authenticate } from "../../middleware/authenticate";
import { createAuthController } from "./auth.controller";
import type { AuthService } from "./auth.service";

export function createAuthRoutes(authService: AuthService) {
  const controller = createAuthController(authService);
  const router = Router();
  const formBody = urlencoded({ extended: false, limit: "10kb" });

  router.post("/register", controller.register);
  router.post("/login", controller.login);
  router.post("/google", controller.google);
  router.post("/resend-verification", controller.resendVerification);
  router.post("/forgot-password", controller.forgotPassword);
  router.post("/logout", authenticate, controller.logout);

  router.get("/verify-email", controller.verifyEmailPage);
  router.post("/verify-email", formBody, controller.verifyEmailSubmit);
  router.get("/reset-password", controller.resetPasswordPage);
  router.post("/reset-password", formBody, controller.resetPasswordSubmit);

  return router;
}
