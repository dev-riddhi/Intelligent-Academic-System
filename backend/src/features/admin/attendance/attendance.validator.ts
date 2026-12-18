import { z } from "zod";

const statusEnum = z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]);

export const markStudentAttendanceSchema = z.object({
  batchId: z.string().uuid(),
  semesterId: z.string().uuid(),
  subjectId: z.string().uuid(),
  date: z.string().date(),
  records: z.array(
    z.object({
      studentId: z.string().uuid(),
      status: statusEnum,
      remarks: z.string().max(255).optional(),
    })
  ).min(1),
});

export const markEmployeeAttendanceSchema = z.object({
  date: z.string().date(),
  records: z.array(
    z.object({
      employeeId: z.string().uuid(),
      status: statusEnum,
      remarks: z.string().max(255).optional(),
    })
  ).min(1),
});

export type MarkStudentAttendanceInput = z.infer<typeof markStudentAttendanceSchema>;
export type MarkEmployeeAttendanceInput = z.infer<typeof markEmployeeAttendanceSchema>;
