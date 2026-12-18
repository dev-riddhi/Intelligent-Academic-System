import { z } from "zod";

export const createBuildingSchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  address: z.string().max(255).optional(),
  floors: z.number().int().min(1).default(1),
  description: z.string().max(255).optional(),
});

export const updateBuildingSchema = createBuildingSchema.partial();
