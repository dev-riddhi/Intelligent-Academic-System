import { z } from "zod";

export const createCourseSchema = z.object({
  departmentId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
  semesterId: z.string().uuid().optional().nullable(),
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  credits: z.number().int().default(3),
});

export const updateCourseSchema = createCourseSchema.partial();
