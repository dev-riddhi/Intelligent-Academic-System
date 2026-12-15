import { z } from "zod";

export const timetableSchema = z.object({
  batchId: z.string().uuid(), semesterId: z.string().uuid(),
  subjectId: z.string().uuid(), facultyId: z.string().uuid(),
  dayOfWeek: z.enum(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"]),
  startTime: z.string().regex(/^\d{2}:\d{2}$/), endTime: z.string().regex(/^\d{2}:\d{2}$/),
  roomNumber: z.string().max(50).nullable().optional(),
}).refine((slot) => slot.startTime < slot.endTime, { path: ["endTime"], message: "End time must be after start time" });

export const updateTimetableSchema = z.object({
  batchId: z.string().uuid().optional(), semesterId: z.string().uuid().optional(),
  subjectId: z.string().uuid().optional(), facultyId: z.string().uuid().optional(),
  dayOfWeek: z.enum(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"]).optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional(), endTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  roomNumber: z.string().max(50).nullable().optional(),
}).refine((slot) => !slot.startTime || !slot.endTime || slot.startTime < slot.endTime, { path: ["endTime"], message: "End time must be after start time" });

export type TimetableInput = z.infer<typeof timetableSchema>;
