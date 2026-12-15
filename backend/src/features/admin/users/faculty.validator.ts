import { z } from "zod";

export const createFacultySchema = z.object({
  userName: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(6).default("Faculty@123"),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  phoneNumber: z.string().max(20).optional(),
  employeeCode: z.string().min(1).max(50),
  departmentId: z.string().uuid(),
  designation: z.string().min(1).max(100),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
  employmentType: z
    .enum(["FULL_TIME", "PART_TIME", "CONTRACT", "ADJUNCT"])
    .default("FULL_TIME"),
  roleType: z
    .enum([
      "TEACHER",
      "IT",
      "ACCOUNTS",
      "STAFF",
      "VC",
      "PRO_VC",
      "REGISTRAR",
      "COE",
      "DEAN",
      "HOD",
      "PROGRAM_COORDINATOR",
      "LIBRARIAN",
      "TA_LAB_INSTRUCTOR",
      "EXTERNAL_EXAMINER",
    ])
    .default("TEACHER"),
  isFaculty: z.boolean().default(true),
});

export const updateFacultySchema = createFacultySchema
  .partial()
  .omit({ password: true });

export const queryFacultySchema = z.object({
  q: z.string().optional(),
  departmentId: z.string().uuid().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export type CreateFacultyInput = z.infer<typeof createFacultySchema>;
export type UpdateFacultyInput = z.infer<typeof updateFacultySchema>;
export type QueryFacultyInput = z.infer<typeof queryFacultySchema>;
