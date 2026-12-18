import { maxNoteBytes } from "../../../services/class-notes.service";
import { z } from "zod";
export const params = z.object({ id: z.string().uuid() });
export const query = z.object({}).strict();
export const note = z.object({
  classId: z.string().uuid(),
  title: z.string().trim().min(1).max(150),
  body: z.string().trim().min(1).max(20000),
}).strict();
export type Note = z.infer<typeof note>;
export const edit = note.extend({ body: z.string().trim().max(20000) });
export const attachment = note.extend({
  semesterId: z.string().uuid(),
  courseId: z.string().uuid(),
  body: z.string().trim().max(20000).default(""),
  file: z.instanceof(File).refine(file => file.size > 0 && file.size <= maxNoteBytes &&
    file.name.length <= 200 && !/[\\/\x00-\x1f]/.test(file.name), "Choose a document up to 10 MB."),
});
export type Attachment = z.infer<typeof attachment>;
