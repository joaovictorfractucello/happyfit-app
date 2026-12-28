import {
  changePasswordSchema,
  consentSchema,
  deleteAccountSchema,
  profileInputSchema,
  updateNameSchema,
  updateProfileSchema,
} from "@happyfit/shared";
import type { Request, Response } from "express";
import { getClientIp } from "../../lib/client-ip";
import { parseInput } from "../../lib/validate";
import { getAuth } from "../../middleware/authenticate";
import type { AuthService } from "../auth/auth.service";
import { getAccountView } from "./account-view";
import { exportAccountData } from "./account-export";
import * as meService from "./me.service";

export function createMeController(authService: AuthService) {
  return {
    async get(request: Request, response: Response) {
      response.json(await getAccountView(getAuth(request).user.id));
    },

    async exportData(request: Request, response: Response) {
      const { user } = getAuth(request);
      response.json(await exportAccountData(user.id, getClientIp(request)));
    },

    async deleteAccount(request: Request, response: Response) {
      const { user } = getAuth(request);
      const input = parseInput(deleteAccountSchema, request.body ?? {});
      await authService.deleteAccount(input, user, { ip: getClientIp(request) });
      response.status(204).end();
    },

    async updateName(request: Request, response: Response) {
      const { user } = getAuth(request);
      const { name } = parseInput(updateNameSchema, request.body);
      await meService.updateName(user.id, name);
      response.json(await getAccountView(user.id));
    },

    async changePassword(request: Request, response: Response) {
      const auth = getAuth(request);
      const input = parseInput(changePasswordSchema, request.body);
      await authService.changePassword(input, auth, { ip: getClientIp(request) });
      response.status(204).end();
    },

    async recordConsents(request: Request, response: Response) {
      const { user } = getAuth(request);
      const input = parseInput(consentSchema, request.body);
      await meService.recordConsents(user.id, input, getClientIp(request));
      response.json(await getAccountView(user.id));
    },

    async withdrawAiConsent(request: Request, response: Response) {
      const { user } = getAuth(request);
      await meService.withdrawAiConsent(user.id, getClientIp(request));
      response.json(await getAccountView(user.id));
    },

    async suggestGoals(request: Request, response: Response) {
      const { user } = getAuth(request);
      const input = parseInput(profileInputSchema, request.body);
      response.json({ goals: await meService.suggestGoals(user, input, getClientIp(request)) });
    },

    async updateProfile(request: Request, response: Response) {
      const { user } = getAuth(request);
      const input = parseInput(updateProfileSchema, request.body);
      await meService.updateProfile(user, input, getClientIp(request));
      response.json(await getAccountView(user.id));
    },
  };
}
