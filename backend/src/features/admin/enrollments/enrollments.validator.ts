import { z } from "zod";
import { enrollmentStatusEnum } from "../../../db/schema";

const id = z.string().uuid().toLowerCase();
const status = z.enum(enrollmentStatusEnum.enumValues);
const placement = z.object({
  studentId: id,
  programId: id,
  academicYearId: id,
  batchId: id.nullable().optional(),
  classId: id.nullable().optional(),
  enrollmentDate: z.string().date().optional(),
  status: status.default("ACTIVE"),
}).strict();

export const enrollmentParams = z.object({ id });
export const createEnrollment = placement;
export const updateEnrollment = placement
  .pick({ batchId: true, classId: true, status: true, enrollmentDate: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Provide at least one change");

export const listEnrollments = placement
  .pick({ studentId: true, programId: true, academicYearId: true, status: true })
  .partial()
  .extend({
    batchId: id.optional(),
    classId: id.optional(),
    limit: z.coerce.number().int().min(1).max(100).default(50),
    offset: z.coerce.number().int().min(0).max(2147483647).default(0),
  });

export type CreateEnrollment = z.infer<typeof createEnrollment>;
export type UpdateEnrollment = z.infer<typeof updateEnrollment>;
export type EnrollmentFilters = z.infer<typeof listEnrollments>;
