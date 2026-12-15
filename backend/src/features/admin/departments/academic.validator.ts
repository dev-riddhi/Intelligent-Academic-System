import { z } from "zod";

export const createDepartmentSchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  description: z.string().optional(),
});

export const updateDepartmentSchema = createDepartmentSchema.partial();

export const createProgramSchema = z.object({
  departmentId: z.string().uuid(),
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  durationYears: z.number().int().positive(),
  description: z.string().optional(),
});

export const updateProgramSchema = createProgramSchema.partial();

export const createCourseSchema = z.object({
  departmentId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
  semesterId: z.string().uuid().optional().nullable(),
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  credits: z.number().int().default(3),
});

export const updateCourseSchema = createCourseSchema.partial();

export const createAcademicYearSchema = z.object({
  name: z.string().min(1).max(50),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
  isCurrent: z.boolean().default(false),
});

export const updateAcademicYearSchema = createAcademicYearSchema.partial();

export const createSemesterSchema = z.object({
  batchId: z.string().uuid(),
  name: z.string().min(1).max(50),
  number: z.number().int().positive(),
});

export const updateSemesterSchema = createSemesterSchema.partial();

export const createBatchSchema = z.object({
  name: z.string().min(1).max(100),
  programId: z.string().uuid(),
  academicYearId: z.string().uuid(),
});

export const updateBatchSchema = createBatchSchema.partial();
