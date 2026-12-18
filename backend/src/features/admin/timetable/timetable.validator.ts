import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

const timetableFields = z.object({
  classId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
  semesterId: z.string().uuid().optional().nullable(),
  subjectId: z.string().uuid().optional(),
  courseId: z.string().uuid().optional(),
  facultyId: z.string().uuid(),
  dayOfWeek: z.enum([
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY",
  ]),
  startTime: z.string().regex(timeRegex, "Format: HH:MM"),
  endTime: z.string().regex(timeRegex, "Format: HH:MM"),
  roomId: z.string().uuid().optional().nullable(),
  roomNumber: z.string().max(50).optional().nullable(),
});

export const timetableSchema = timetableFields.refine(
  ({ subjectId, courseId }) => Boolean(subjectId) !== Boolean(courseId),
  "Select a subject or a course."
);

export const updateTimetableSchema = timetableFields.partial().refine(
  ({ subjectId, courseId }) => !(subjectId && courseId),
  "Select only one subject or course."
);

export type TimetableInput = z.infer<typeof timetableSchema>;
export type UpdateTimetableInput = z.infer<typeof updateTimetableSchema>;
