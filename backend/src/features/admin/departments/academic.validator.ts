import { z } from "zod";

export const createDepartmentSchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  description: z.string().optional(),
});

export const updateDepartmentSchema = createDepartmentSchema.partial();

export const createSchoolSchema = z.object({
  name: z.string().min(1).max(150),
  code: z.string().min(1).max(20),
  description: z.string().optional(),
});

export const updateSchoolSchema = createSchoolSchema.partial();

export const createRoomSchema = z.object({
  building: z.string().min(1).max(100),
  roomNumber: z.string().min(1).max(50),
  capacity: z.number().int().positive(),
  roomType: z
    .enum(["CLASSROOM", "LAB", "EXAM_HALL", "AUDITORIUM"])
    .default("CLASSROOM"),
  isAvailable: z.boolean().default(true),
});

export const updateRoomSchema = createRoomSchema.partial();

export const createProgramSchema = z.object({
  departmentId: z.string().uuid(),
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  durationYears: z.number().int().positive(),
  description: z.string().optional(),
  totalFee: z.number().nonnegative().optional(),
  semesterFee: z.number().nonnegative().optional(),
});

export const updateProgramSchema = createProgramSchema.partial();

export const createCourseSchema = z.object({
  departmentId: z.string().uuid(),
  programId: z.string().uuid(),
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  credits: z.number().int().positive().default(3),
});

export const updateCourseSchema = createCourseSchema.partial();

export const createAcademicYearSchema = z
  .object({
    name: z.string().min(1).max(50),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
    isCurrent: z.boolean().default(false),
  })
  .refine((d) => d.endDate > d.startDate, {
    message: "endDate must be after startDate",
    path: ["endDate"],
  });

export const updateAcademicYearSchema = z
  .object({
    name: z.string().min(1).max(50),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
    isCurrent: z.boolean(),
  })
  .partial()
  .refine((d) => !d.startDate || !d.endDate || d.endDate > d.startDate, {
    message: "endDate must be after startDate",
    path: ["endDate"],
  });

export const createSemesterSchema = z.object({
  name: z.string().min(1).max(50),
  number: z.number().int().positive(),
});

export const createBatchSchema = z.object({
  name: z.string().min(1).max(100),
  programId: z.string().uuid(),
  academicYearId: z.string().uuid(),
});

export const createClassSchema = z.object({
  programId: z.string().uuid(),
  academicYearId: z.string().uuid(),
  semesterId: z.string().uuid().optional(),
  sectionId: z.string().uuid().optional(),
  name: z.string().min(1).max(50),
  semester: z.number().int().positive(),
  section: z.string().min(1).max(10),
});
