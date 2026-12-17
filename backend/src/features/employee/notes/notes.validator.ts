import { z } from "zod";
export const params = z.object({ id: z.string().uuid() });
export const query = z.object({}).strict();
export const note = z.object({
  classId: z.string().uuid(),
  title: z.string().trim().min(1).max(150),
  body: z.string().trim().min(1).max(20000),
}).strict();
export type Note = z.infer<typeof note>;
