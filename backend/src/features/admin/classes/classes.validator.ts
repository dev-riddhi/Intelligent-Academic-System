import { z } from "zod";

export const createClassSchema = z.object({
  batchId: z.string().uuid(),
  semesterId: z.string().uuid().optional().nullable(),
  roomId: z.string().uuid().optional().nullable(),
  name: z.string().min(1).max(100),
  section: z.string().min(1).max(20).default("A"),
  capacity: z.number().int().min(1).default(60),
});

export const updateClassSchema = createClassSchema.partial();

export type CreateClassInput = z.infer<typeof createClassSchema>;
export type UpdateClassInput = z.infer<typeof updateClassSchema>;
