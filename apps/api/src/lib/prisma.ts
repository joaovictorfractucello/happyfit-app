import { PrismaNeon } from "@prisma/adapter-neon";
import { env } from "../config/env";
import { PrismaClient } from "../generated/prisma/client";

export const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: env.databaseUrl }),
});
