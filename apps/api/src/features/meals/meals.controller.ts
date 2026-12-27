import { createMealSchema, updateMealSchema } from "@happyfit/shared";
import type { Request, Response } from "express";
import { z } from "zod";
import { parseInput } from "../../lib/validate";
import { getAuth } from "../../middleware/authenticate";
import * as mealsService from "./meals.service";

const mealIdParams = z.object({ id: z.string().min(1).max(40) });

export const mealsController = {
  async listFrequent(request: Request, response: Response) {
    response.json(await mealsService.listFrequentMeals(getAuth(request).user.id));
  },

  async create(request: Request, response: Response) {
    const input = parseInput(createMealSchema, request.body);
    response.status(201).json(await mealsService.createMeal(getAuth(request).user.id, input));
  },

  async update(request: Request, response: Response) {
    const { id } = parseInput(mealIdParams, request.params);
    const { items } = parseInput(updateMealSchema, request.body);
    response.json(await mealsService.replaceMealItems(getAuth(request).user.id, id, items));
  },

  async remove(request: Request, response: Response) {
    const { id } = parseInput(mealIdParams, request.params);
    await mealsService.deleteMeal(getAuth(request).user.id, id);
    response.status(204).end();
  },
};
