import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "../../../db";
import { batches, classes, semesters, studentFees, students, studentEnrollments as enrollments } from "../../../db/schema";
import { AppError } from "../../../middleware/error.middleware";
import type { CreateEnrollment, EnrollmentFilters, UpdateEnrollment } from "./enrollments.validator";

const details = {
  student: {
    columns: { id: true, studentCode: true, rollNumber: true },
    with: { user: { columns: { firstName: true, lastName: true } } },
  },
  program: true,
  academicYear: true,
  batch: true,
  class: true,
} as const;

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function checkPlacement(tx: Transaction, data: CreateEnrollment, id?: string) {
  // Serialize competing activations even when the student has no enrollment yet.
  const [student] = await tx.select({ id: students.id }).from(students)
    .where(eq(students.id, data.studentId)).for("update");
  if (!student) throw new AppError(404, "Student not found");

  if (data.classId && !data.batchId) {
    throw new AppError(400, "Select a batch before assigning a class.");
  }

  if (data.batchId) {
    const [batch] = await tx.select().from(batches)
      .where(eq(batches.id, data.batchId)).for("share");
    if (!batch) throw new AppError(404, "Batch not found");
    if (batch.programId !== data.programId || batch.academicYearId !== data.academicYearId) {
      throw new AppError(400, "Batch must belong to the selected program and academic year");
    }
  }

  if (data.classId) {
    const [cls] = await tx.select().from(classes)
      .where(eq(classes.id, data.classId)).for("share");
    if (!cls) throw new AppError(404, "Class not found");
    if (cls.batchId !== data.batchId) {
      throw new AppError(400, "Class must belong to the selected batch");
    }
  }

  if (!id) {
    const existing = await tx.query.studentEnrollments.findFirst({
      columns: { id: true },
      where: and(
        eq(enrollments.studentId, data.studentId),
        eq(enrollments.programId, data.programId),
        eq(enrollments.academicYearId, data.academicYearId)
      ),
    });
    if (existing) throw new AppError(409, "Edit the existing enrollment for this program and year.");
  }

  if (data.status === "ACTIVE") {
    const active = await tx.query.studentEnrollments.findFirst({
      columns: { id: true },
      where: and(
        eq(enrollments.studentId, data.studentId),
        eq(enrollments.status, "ACTIVE"),
        id ? ne(enrollments.id, id) : undefined
      ),
    });
    if (active) throw new AppError(409, "Student already has an active enrollment");
  }
}

async function syncStudentFeesForEnrollment(tx: Transaction, studentId: string, batchId?: string | null) {
  if (!batchId) return;
  const [batch] = await tx.select().from(batches).where(eq(batches.id, batchId));
  if (!batch) return;
  const batchSemesters = await tx.query.semesters.findMany({
    where: eq(semesters.batchId, batchId),
  });
  if (batchSemesters.length === 0) return;
  const totalFeeNum = Number(batch.totalFee || 0);
  const totalFeeStr = totalFeeNum.toFixed(2);
  const semesterFeeStr = (totalFeeNum / batchSemesters.length).toFixed(2);

  await tx
    .insert(studentFees)
    .values(
      batchSemesters.map((sem) => ({
        studentId,
        batchId,
        semesterId: sem.id,
        semesterNumber: sem.number,
        semesterFee: semesterFeeStr,
        totalFee: totalFeeStr,
        paidAmount: "0.00",
        status: "PENDING" as const,
      }))
    )
    .onConflictDoNothing({ target: [studentFees.studentId, studentFees.semesterId] });
}

export class EnrollmentModel {
  static list(filters: EnrollmentFilters) {
    const { studentId, batchId, classId, programId, academicYearId, status, limit, offset } = filters;
    return db.query.studentEnrollments.findMany({
      where: and(
        studentId ? eq(enrollments.studentId, studentId) : undefined,
        batchId ? eq(enrollments.batchId, batchId) : undefined,
        classId ? eq(enrollments.classId, classId) : undefined,
        programId ? eq(enrollments.programId, programId) : undefined,
        academicYearId ? eq(enrollments.academicYearId, academicYearId) : undefined,
        status ? eq(enrollments.status, status) : undefined
      ),
      with: details,
      orderBy: [desc(enrollments.enrollmentDate), desc(enrollments.id)],
      limit,
      offset,
    });
  }

  static findById(id: string) {
    return db.query.studentEnrollments.findFirst({
      where: eq(enrollments.id, id),
      with: details,
    });
  }

  static create(input: CreateEnrollment) {
    return db.transaction(async (tx) => {
      await checkPlacement(tx, input);
      const [created] = await tx.insert(enrollments).values(input).returning();
      await syncStudentFeesForEnrollment(tx, created.studentId, created.batchId);
      return created;
    });
  }

  static update(id: string, changes: UpdateEnrollment) {
    return db.transaction(async (tx) => {
      const [current] = await tx.select().from(enrollments)
        .where(eq(enrollments.id, id)).for("update");
      if (!current) throw new AppError(404, "Enrollment not found");
      const moving = changes.batchId !== undefined && changes.batchId !== current.batchId;
      const patch = moving && changes.classId === undefined ? { ...changes, classId: null } : changes;
      await checkPlacement(tx, { ...current, ...patch }, id);
      const [updated] = await tx.update(enrollments).set(patch)
        .where(eq(enrollments.id, id)).returning();
      await syncStudentFeesForEnrollment(tx, updated.studentId, updated.batchId);
      return updated;
    });
  }
}
