import { AppError } from "../../../middleware/error.middleware";
import { batches, semesters, subjects, studentEnrollments } from "../../../db/schema";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "../../../db/index";
import {
  attendance,
  employeeAttendance,
  employees,
  students,
} from "../../../db/schema/index";
import type {
  MarkEmployeeAttendanceInput,
  MarkStudentAttendanceInput,
} from "./attendance.validator";

export class AdminAttendanceModel {
  static async options() {
    const [batchList, terms, subjectList] = await Promise.all([
      db.select().from(batches), db.select().from(semesters), db.select().from(subjects),
    ]);
    return { batches: batchList, semesters: terms, subjects: subjectList };
  }

  static async listStudents() {
    return db.query.students.findMany({
      with: { user: { columns: { firstName: true, lastName: true } }, enrollments: { columns: { batchId: true, status: true } } },
    });
  }

  static async listEmployees() {
    return db.query.employees.findMany({
      with: { user: { columns: { firstName: true, lastName: true, email: true } }, department: true },
    });
  }

  static async listStudentAttendance(filters?: {
    batchId?: string;
    semesterId?: string;
    subjectId?: string;
    date?: string;
  }) {
    const conditions = [isNull(attendance.timetableId)];
    if (filters?.batchId) conditions.push(eq(attendance.batchId, filters.batchId));
    if (filters?.semesterId) conditions.push(eq(attendance.semesterId, filters.semesterId));
    if (filters?.subjectId) conditions.push(eq(attendance.subjectId, filters.subjectId));
    if (filters?.date) conditions.push(eq(attendance.date, filters.date));

    return db.query.attendance.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [desc(attendance.date)],
      with: {
        student: { with: { user: { columns: { firstName: true, lastName: true, email: true } } } },
        subject: true,
        batch: true,
        semester: true,
      },
    });
  }

  static async markStudentAttendance(input: MarkStudentAttendanceInput) {
    return db.transaction(async tx => {
      const semester = await tx.query.semesters.findFirst({
        where: and(eq(semesters.id, input.semesterId), eq(semesters.batchId, input.batchId)),
      });
      if (!semester) throw new AppError(400, "Select a semester in the chosen batch.");
      const roster = await tx.select({ id: studentEnrollments.studentId }).from(studentEnrollments)
        .where(and(eq(studentEnrollments.batchId, input.batchId), eq(studentEnrollments.status, "ACTIVE")))
        .for("share");
      const enrolled = new Set(roster.map(row => row.id));
      if (input.records.some(row => !enrolled.has(row.studentId))) {
        throw new AppError(400, "Attendance requires active enrollment in the selected batch.");
      }
      const results = [];
      for (const rec of input.records) {
        const existing = await tx.query.attendance.findFirst({
          where: and(
            eq(attendance.studentId, rec.studentId),
            eq(attendance.batchId, input.batchId),
            eq(attendance.semesterId, input.semesterId),
            isNull(attendance.timetableId),
            eq(attendance.subjectId, input.subjectId),
            eq(attendance.date, input.date)
          ),
        });

        if (existing) {
          const [updated] = await tx
            .update(attendance)
            .set({
              status: rec.status,
              remarks: rec.remarks || null,
              updatedAt: new Date(),
            })
            .where(eq(attendance.id, existing.id))
            .returning();
          results.push(updated);
        } else {
          const [created] = await tx
            .insert(attendance)
            .values({
              studentId: rec.studentId,
              batchId: input.batchId,
              semesterId: input.semesterId,
              subjectId: input.subjectId,
              date: input.date,
              status: rec.status,
              remarks: rec.remarks || null,
            })
            .returning();
          results.push(created);
        }
      }
      return results;
    });
  }

  static async listEmployeeAttendance(date?: string) {
    return db.query.employeeAttendance.findMany({
      where: date ? eq(employeeAttendance.date, date) : undefined,
      orderBy: [desc(employeeAttendance.date)],
      with: {
        employee: { with: { user: { columns: { firstName: true, lastName: true, email: true } }, department: true } },
      },
    });
  }

  static async markEmployeeAttendance(input: MarkEmployeeAttendanceInput) {
    const results = [];
    for (const rec of input.records) {
      const existing = await db.query.employeeAttendance.findFirst({
        where: and(
          eq(employeeAttendance.employeeId, rec.employeeId),
          eq(employeeAttendance.date, input.date)
        ),
      });

      if (existing) {
        const [updated] = await db
          .update(employeeAttendance)
          .set({
            status: rec.status,
            remarks: rec.remarks || null,
            updatedAt: new Date(),
          })
          .where(eq(employeeAttendance.id, existing.id))
          .returning();
        results.push(updated);
      } else {
        const [created] = await db
          .insert(employeeAttendance)
          .values({
            employeeId: rec.employeeId,
            date: input.date,
            status: rec.status,
            remarks: rec.remarks || null,
          })
          .returning();
        results.push(created);
      }
    }
    return results;
  }
}
