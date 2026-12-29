import {
  emailOnlySchema,
  googleLoginSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  tokenField,
} from "@happyfit/shared";
import type { Request, Response } from "express";
import { z } from "zod";
import {
  AppError,
  CommonPasswordError,
  InvalidTokenError,
  RateLimitedError,
  WeakPasswordError,
} from "../../lib/errors";
import { getClientIp } from "../../lib/client-ip";
import { parseInput } from "../../lib/validate";
import { getAuth } from "../../middleware/authenticate";
import { getAccountView } from "../me/account-view";
import { renderPage } from "./auth.pages";
import type { AuthService } from "./auth.service";

const ACCEPTED_MESSAGE = {
  message: "Se der certo, você receberá um e-mail em instantes.",
};
const tokenQuery = z.object({ token: tokenField });

export function createAuthController(authService: AuthService) {
  const origin = (request: Request) => ({ ip: getClientIp(request) });

  async function respondWithSession(
    response: Response,
    result: { user: { id: string }; token: string; expiresAt: Date },
  ) {
    response.json({
      token: result.token,
      expiresAt: result.expiresAt,
      user: await getAccountView(result.user.id),
    });
  }

  function respondWithPageError(
    response: Response,
    error: unknown,
    retryForm?: Parameters<typeof renderPage>[0],
  ) {
    if (error instanceof RateLimitedError) {
      return response
        .status(429)
        .type("html")
        .send(renderPage({ key: "tooManyAttempts" }));
    }
    const passwordRefused =
      error instanceof WeakPasswordError || error instanceof CommonPasswordError;
    if (passwordRefused && retryForm) {
      return response
        .status(400)
        .type("html")
        .send(renderPage({ ...retryForm, error: error.message }));
    }
    if (error instanceof InvalidTokenError || error instanceof AppError) {
      return response
        .status(400)
        .type("html")
        .send(renderPage({ key: "invalidLink" }));
    }
    throw error;
  }

  return {
    async register(request: Request, response: Response) {
      await authService.register(parseInput(registerSchema, request.body), origin(request));
      response.status(202).json(ACCEPTED_MESSAGE);
    },

    async login(request: Request, response: Response) {
      const result = await authService.login(
        parseInput(loginSchema, request.body),
        origin(request),
      );
      await respondWithSession(response, result);
    },

    async google(request: Request, response: Response) {
      const { idToken } = parseInput(googleLoginSchema, request.body);
      await respondWithSession(
        response,
        await authService.loginWithGoogle(idToken, origin(request)),
      );
    },

    async resendVerification(request: Request, response: Response) {
      const { email } = parseInput(emailOnlySchema, request.body);
      await authService.resendVerification(email, origin(request));
      response.status(202).json(ACCEPTED_MESSAGE);
    },

    async forgotPassword(request: Request, response: Response) {
      const { email } = parseInput(emailOnlySchema, request.body);
      await authService.requestPasswordReset(email, origin(request));
      response.status(202).json(ACCEPTED_MESSAGE);
    },

    async logout(request: Request, response: Response) {
      await authService.logout(getAuth(request).token, origin(request));
      response.status(204).end();
    },

    verifyEmailPage(request: Request, response: Response) {
      const query = tokenQuery.safeParse(request.query);
      const html = query.success
        ? renderPage({
            key: "verifyConfirm",
            form: {
              action: "/auth/verify-email",
              token: query.data.token,
              button: "Confirmar e-mail",
            },
          })
        : renderPage({ key: "invalidLink" });
      response
        .status(query.success ? 200 : 400)
        .type("html")
        .send(html);
    },

    async verifyEmailSubmit(request: Request, response: Response) {
      const body = tokenQuery.safeParse(request.body);
      if (!body.success)
        return response
          .status(400)
          .type("html")
          .send(renderPage({ key: "invalidLink" }));
      try {
        await authService.verifyEmail(body.data.token, origin(request));
        response.type("html").send(renderPage({ key: "verified" }));
      } catch (error) {
        respondWithPageError(response, error);
      }
    },

    resetPasswordPage(request: Request, response: Response) {
      const query = tokenQuery.safeParse(request.query);
      const html = query.success
        ? renderPage({
            key: "resetForm",
            form: {
              action: "/auth/reset-password",
              token: query.data.token,
              button: "Salvar senha",
              passwordField: true,
            },
          })
        : renderPage({ key: "invalidLink" });
      response
        .status(query.success ? 200 : 400)
        .type("html")
        .send(html);
    },

    async resetPasswordSubmit(request: Request, response: Response) {
      const body = resetPasswordSchema.safeParse(request.body);
      const tokenOnly = tokenQuery.safeParse(request.body);
      if (!body.success) {
        const retryForm = tokenOnly.success
          ? renderPage({
              key: "resetForm",
              error: new WeakPasswordError().message,
              form: {
                action: "/auth/reset-password",
                token: tokenOnly.data.token,
                button: "Salvar senha",
                passwordField: true,
              },
            })
          : renderPage({ key: "invalidLink" });
        return response.status(400).type("html").send(retryForm);
      }
      const retryForm = {
        key: "resetForm" as const,
        form: {
          action: "/auth/reset-password",
          token: body.data.token,
          button: "Salvar senha",
          passwordField: true,
        },
      };
      try {
        await authService.resetPassword(body.data, origin(request));
        response.type("html").send(renderPage({ key: "resetDone" }));
      } catch (error) {
        respondWithPageError(response, error, retryForm);
      }
    },
  };
}
