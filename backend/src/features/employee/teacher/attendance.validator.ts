import { z } from "zod";

export const recordAttendanceSchema = z.object({
  studentId: z.string().uuid(),
  batchId: z.string().uuid(),
  semesterId: z.string().uuid(),
  subjectId: z.string().uuid(),
  timetableId: z.string().uuid().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
  status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]),
  remarks: z.string().max(255).optional(),
});

export const queryAttendanceSchema = z.object({
  date: z.string().optional(),
  batchId: z.string().uuid().optional(),
  semesterId: z.string().uuid().optional(),
  subjectId: z.string().uuid().optional(),
  studentId: z.string().uuid().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(50),
});

export type RecordAttendanceInput = z.infer<typeof recordAttendanceSchema>;
export type QueryAttendanceInput = z.infer<typeof queryAttendanceSchema>;
