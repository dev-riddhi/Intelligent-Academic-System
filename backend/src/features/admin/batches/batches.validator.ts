import { z } from "zod";

export const createBatchSchema = z.object({
  name: z.string().min(1).max(100),
  programId: z.string().uuid(),
  academicYearId: z.string().uuid(),
  totalFee: z.coerce.number().min(0).optional().default(0),
});

export const updateBatchSchema = createBatchSchema.partial();
