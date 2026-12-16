import { z } from "zod";

const timeRegex = /^\d{2}:\d{2}(:\d{2})?$/;

export const timetableSchema = z.object({
  batchId: z.string().uuid(),
  semesterId: z.string().uuid(),
  subjectId: z.string().uuid(),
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
  roomNumber: z.string().max(50).optional().nullable(),
});

export const updateTimetableSchema = timetableSchema.partial();

export type TimetableInput = z.infer<typeof timetableSchema>;
export type UpdateTimetableInput = z.infer<typeof updateTimetableSchema>;
