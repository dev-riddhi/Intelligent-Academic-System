import { eq, desc, count, and, isNull } from "drizzle-orm";
import { db } from "../db/index";
import { studentAttendance, employeeAttendance } from "../db/schema/index";

export type StudentAttendance = typeof studentAttendance.$inferSelect;
export type NewStudentAttendance = typeof studentAttendance.$inferInsert;
export type EmployeeAttendance = typeof employeeAttendance.$inferSelect;
export type NewEmployeeAttendance = typeof employeeAttendance.$inferInsert;

export class AttendanceModel {
  static async findById(id: string) {
    return db.query.studentAttendance.findFirst({
      where: and(
        eq(studentAttendance.id, id),
        isNull(studentAttendance.deletedAt)
      ),
      with: {
        student: true,
        course: true,
        markedByEmployee: true,
      },
    });
  }

  static async findByStudentId(studentId: string, limit?: number) {
    return db.query.studentAttendance.findMany({
      where: and(
        eq(studentAttendance.studentId, studentId),
        isNull(studentAttendance.deletedAt)
      ),
      orderBy: [desc(studentAttendance.date)],
      limit,
      with: {
        course: true,
      },
    });
  }

  static async findByCourseAndDate(courseId: string, dateStr: string) {
    return db.query.studentAttendance.findMany({
      where: and(
        eq(studentAttendance.courseId, courseId),
        eq(studentAttendance.date, dateStr),
        isNull(studentAttendance.deletedAt)
      ),
      with: {
        student: true,
        course: true,
      },
    });
  }

  static async create(data: NewStudentAttendance) {
    const [created] = await db
      .insert(studentAttendance)
      .values(data)
      .returning();
    return created;
  }

  static async createMany(data: NewStudentAttendance[]) {
    return db.insert(studentAttendance).values(data).returning();
  }

  static async update(id: string, data: Partial<NewStudentAttendance>) {
    const [updated] = await db
      .update(studentAttendance)
      .set(data)
      .where(eq(studentAttendance.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .update(studentAttendance)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(
        and(eq(studentAttendance.id, id), isNull(studentAttendance.deletedAt))
      )
      .returning({ id: studentAttendance.id });
    return deleted;
  }

  static async getRate() {
    const [total] = await db
      .select({ count: count() })
      .from(studentAttendance)
      .where(isNull(studentAttendance.deletedAt));
    const [present] = await db
      .select({ count: count() })
      .from(studentAttendance)
      .where(
        and(
          eq(studentAttendance.status, "PRESENT"),
          isNull(studentAttendance.deletedAt)
        )
      );

    if (total.count === 0) return "0.0";
    return ((present.count / total.count) * 100).toFixed(1);
  }

  static async countAll() {
    const [result] = await db
      .select({ total: count() })
      .from(studentAttendance)
      .where(isNull(studentAttendance.deletedAt));
    return result.total;
  }
}
