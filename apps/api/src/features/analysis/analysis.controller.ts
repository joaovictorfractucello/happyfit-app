import { analysisInputSchema } from "@happyfit/shared";
import type { Request, Response } from "express";
import { parseInput } from "../../lib/validate";
import { getAuth } from "../../middleware/authenticate";
import type { AnalysisService } from "./analysis.service";

export function createAnalysisController(analysisService: AnalysisService) {
  return {
    async getQuota(request: Request, response: Response) {
      response.json(await analysisService.getQuota(getAuth(request).user));
    },

    async analyze(request: Request, response: Response) {
      const input = parseInput(analysisInputSchema, request.body);
      response.json(await analysisService.analyze(getAuth(request).user, input));
    },
  };
}
