import { db } from "../../../db";
import { and, desc, eq } from "drizzle-orm";
import { AppError } from "../../../middleware/error.middleware";
import { attendance, semesters, studentEnrollments } from "../../../db/schema";
export class AttendanceModel {
  static async findAttendance(filters: { batchId?: string; semesterId?: string; date?: string; subjectId?: string }) {
    const conditions = [];
    if (filters.batchId) conditions.push(eq(attendance.batchId, filters.batchId));
    if (filters.semesterId) conditions.push(eq(attendance.semesterId, filters.semesterId));
    if (filters.date) conditions.push(eq(attendance.date, filters.date));
    if (filters.subjectId) conditions.push(eq(attendance.subjectId, filters.subjectId));
    return db.query.attendance.findMany({ where: conditions.length ? and(...conditions) : undefined, orderBy: [desc(attendance.date)], limit: 50, with: { student: true, subject: true } });
  }
  static async create(data: typeof attendance.$inferInsert) {
    const [placement] = await db.select({ id: studentEnrollments.id })
      .from(studentEnrollments)
      .innerJoin(semesters, eq(semesters.batchId, studentEnrollments.batchId))
      .where(and(
        eq(studentEnrollments.studentId, data.studentId),
        eq(studentEnrollments.batchId, data.batchId),
        eq(studentEnrollments.status, "ACTIVE"),
        eq(semesters.id, data.semesterId),
      ));
    if (!placement) throw new AppError(400, "Check the student's active batch and semester.");
    const [created] = await db.insert(attendance).values(data).returning();
    return created;
  }
}
