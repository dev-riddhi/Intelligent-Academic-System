import { z } from "zod";

export const createStudentSchema = z.object({
  userName: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(6).default("Student@123"),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  phoneNumber: z.string().max(20).optional(),
  studentCode: z.string().min(1).max(50),
  rollNumber: z.string().min(1).max(50),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  bloodGroup: z.string().max(10).optional(),
  guardianName: z.string().max(100).optional(),
  guardianPhone: z.string().max(20).optional(),
  guardianRelationship: z.string().max(50).optional(),
  guardianEmail: z.string().email().optional(),
  address: z.string().optional(),
});

export const updateStudentSchema = createStudentSchema
  .partial()
  .omit({ password: true });

export const queryStudentSchema = z.object({
  q: z.string().optional(),
  status: z.enum(["ACTIVE", "COMPLETED", "DROPPED", "SUSPENDED"]).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
export type QueryStudentInput = z.infer<typeof queryStudentSchema>;
