import { z } from "zod";

export const createAcademicYearSchema = z.object({
  name: z.string().min(1).max(50),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
  isCurrent: z.boolean().default(false),
});

export const updateAcademicYearSchema = createAcademicYearSchema.partial();
