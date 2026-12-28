import { bodyMeasureSchema, dateField } from "@happyfit/shared";
import type { Request, Response } from "express";
import { z } from "zod";
import { parseInput } from "../../lib/validate";
import { getAuth } from "../../middleware/authenticate";
import * as bodyService from "./body.service";

const dateParams = z.object({ date: dateField });

export const bodyController = {
  async list(request: Request, response: Response) {
    response.json(await bodyService.listMeasures(getAuth(request).user.id));
  },

  async save(request: Request, response: Response) {
    const { date } = parseInput(dateParams, request.params);
    const input = parseInput(bodyMeasureSchema, request.body);
    response.json(await bodyService.saveMeasure(getAuth(request).user.id, date, input));
  },
};
