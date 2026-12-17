import { z } from "zod";
import { examTypeEnum } from "../../../db/schema";

const id = z.string().uuid();
const points = z.number().min(0).max(999.99).multipleOf(0.01);
export const params = z.object({ id });
export const query = z.object({ examId: id.optional() }).strict();
export const exam = z.object({
  subjectId: id, academicYearId: id, name: z.string().trim().min(1).max(100),
  examType: z.enum(examTypeEnum.enumValues), date: z.string().date(),
  totalMarks: points.positive(), passingMarks: points,
}).strict().refine(row => row.passingMarks <= row.totalMarks, "Passing marks exceed total marks");
export const mark = z.object({
  examId: id, studentId: id, marksObtained: points, grade: z.string().trim().max(5).optional(),
  remarks: z.string().trim().max(255).optional(), isAbsent: z.boolean().default(false),
}).strict().refine(row => !row.isAbsent || row.marksObtained === 0, "Absences must have zero marks");
export type Exam = z.infer<typeof exam>;
export type Mark = z.infer<typeof mark>;
