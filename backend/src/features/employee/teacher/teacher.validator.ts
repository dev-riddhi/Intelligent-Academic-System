import { z } from "zod";
export const queryTeacherAttendanceSchema = z.object({ batchId: z.string().optional(), semesterId: z.string().optional(), subjectId: z.string().optional(), date: z.string().optional() });
export const gradeSubmissionSchema = z.object({ examId: z.string().uuid(), studentId: z.string().uuid(), marksObtained: z.number().min(0), grade: z.string().max(5).optional(), remarks: z.string().max(255).optional(), isAbsent: z.boolean().default(false) });
