import { z } from "zod";

export const createProgramSchema = z.object({
  departmentId: z.string().uuid(),
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  durationYears: z
    .number()
    .positive()
    .refine((durationYears) => Number.isInteger(durationYears * 2), {
      message: "Duration must be a whole year or a half-year increment",
    }),
  description: z.string().optional(),
});

export const updateProgramSchema = createProgramSchema.partial();
