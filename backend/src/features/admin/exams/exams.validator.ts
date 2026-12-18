import { z } from "zod";
import { examTypeEnum } from "../../../db/schema";

const id = z.string().uuid();
const points = z.number().min(0).max(999.99).multipleOf(0.01);
export const exam = z.object({
  batchId: id.optional(), classId: id.optional(), semesterId: id.optional(),
  subjectId: id, academicYearId: id, name: z.string().trim().min(1).max(100),
  examType: z.enum(examTypeEnum.enumValues), date: z.string().date(),
  totalMarks: points.positive(), passingMarks: points,
}).strict().refine(row => row.passingMarks <= row.totalMarks, "Passing marks exceed total marks")
  .refine(row => {
    const targeted = row.examType === "CLASS_TEST" || row.examType === "SEMESTER" ||
      row.batchId || row.classId || row.semesterId;
    return !targeted || Boolean(row.batchId && row.classId && row.semesterId);
  }, "Choose a batch, class section and semester together.");
export type Exam = z.infer<typeof exam>;
