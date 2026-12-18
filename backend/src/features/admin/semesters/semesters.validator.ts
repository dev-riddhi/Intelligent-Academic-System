import { z } from "zod";

export const createSemesterSchema = z.object({
  batchId: z.string().uuid(),
  name: z.string().min(1).max(50),
  number: z.number().int().positive(),
});

export const updateSemesterSchema = createSemesterSchema.partial();
