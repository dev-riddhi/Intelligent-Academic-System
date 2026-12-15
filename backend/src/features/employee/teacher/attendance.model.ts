import { eq, desc, count, and } from "drizzle-orm";
import { db } from "../../../db/index";
import { attendance } from "../../../db/schema/index";

export type Attendance = typeof attendance.$inferSelect;
export type NewAttendance = typeof attendance.$inferInsert;

export class AttendanceModel {
  static async findById(id: string) {
    return db.query.attendance.findFirst({
      where: eq(attendance.id, id),
      with: {
        student: true,
        batch: true,
        semester: true,
        subject: true,
      },
    });
  }

  static async findByStudentId(studentId: string, limit?: number) {
    return db.query.attendance.findMany({
      where: eq(attendance.studentId, studentId),
      orderBy: [desc(attendance.date)],
      limit,
      with: {
        subject: true,
        batch: true,
        semester: true,
      },
    });
  }

  static async findByBatchAndDate(batchId: string, dateStr: string) {
    return db.query.attendance.findMany({
      where: and(
        eq(attendance.batchId, batchId),
        eq(attendance.date, dateStr)
      ),
      with: {
        student: true,
        subject: true,
      },
    });
  }

  static async create(data: NewAttendance) {
    const [created] = await db.insert(attendance).values(data).returning();
    return created;
  }

  static async createMany(data: NewAttendance[]) {
    return db.insert(attendance).values(data).returning();
  }

  static async update(id: string, data: Partial<NewAttendance>) {
    const [updated] = await db
      .update(attendance)
      .set(data)
      .where(eq(attendance.id, id))
      .returning();
    return updated;
  }

  static async getRate() {
    const [total] = await db.select({ count: count() }).from(attendance);
    const [present] = await db
      .select({ count: count() })
      .from(attendance)
      .where(eq(attendance.status, "PRESENT"));

    if (total.count === 0) return "0.0";
    return ((present.count / total.count) * 100).toFixed(1);
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(attendance);
    return result.total;
  }
}

