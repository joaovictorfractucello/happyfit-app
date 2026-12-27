import { dateField, periodSchema, updateDaySchema } from "@happyfit/shared";
import type { Request, Response } from "express";
import { z } from "zod";
import { parseInput } from "../../lib/validate";
import { getAuth } from "../../middleware/authenticate";
import * as daysService from "./days.service";

const dateParams = z.object({ date: dateField });

export const daysController = {
  async list(request: Request, response: Response) {
    const period = parseInput(periodSchema, request.query);
    response.json(await daysService.listRecordedDays(getAuth(request).user.id, period));
  },

  async get(request: Request, response: Response) {
    const { date } = parseInput(dateParams, request.params);
    response.json(await daysService.getDay(getAuth(request).user.id, date));
  },

  async update(request: Request, response: Response) {
    const { date } = parseInput(dateParams, request.params);
    const input = parseInput(updateDaySchema, request.body);
    response.json(await daysService.updateDay(getAuth(request).user.id, date, input));
  },
};
