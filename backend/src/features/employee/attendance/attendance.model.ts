import { db } from "../../../db";
import { and, desc, eq } from "drizzle-orm";
import { attendance } from "../../../db/schema";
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
    const [created] = await db.insert(attendance).values(data).returning();
    return created;
  }
}
