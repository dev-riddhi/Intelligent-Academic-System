import { z } from "zod";

export const createBatchSchema = z.object({
  name: z.string().min(1).max(100),
  programId: z.string().uuid(),
  academicYearId: z.string().uuid(),
});

export const updateBatchSchema = createBatchSchema.partial();

export const createSemesterSchema = z.object({
  batchId: z.string().uuid(),
  name: z.string().min(1).max(50),
  number: z.number().int().positive(),
});

export const updateSemesterSchema = createSemesterSchema.partial();
