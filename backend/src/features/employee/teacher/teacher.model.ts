import { and, desc, eq } from "drizzle-orm";
import { db } from "../../../db";
import { attendance, examResults } from "../../../db/schema";

export class TeacherModel {
  static async findAttendance(filters: { batchId?: string; semesterId?: string; date?: string; subjectId?: string }) {
    const conditions = [];
    if (filters.batchId) conditions.push(eq(attendance.batchId, filters.batchId));
    if (filters.semesterId) conditions.push(eq(attendance.semesterId, filters.semesterId));
    if (filters.date) conditions.push(eq(attendance.date, filters.date));
    if (filters.subjectId) conditions.push(eq(attendance.subjectId, filters.subjectId));
    return db.query.attendance.findMany({ where: conditions.length ? and(...conditions) : undefined, orderBy: [desc(attendance.date)], limit: 50, with: { student: true, subject: true } });
  }
  static findGradebook(examId?: string) {
    return examId
      ? db.query.examResults.findMany({ where: eq(examResults.examId, examId), with: { student: true, exam: true }, limit: 50 })
      : db.query.examResults.findMany({ with: { student: true, exam: true }, limit: 50 });
  }
  static async createGrade(data: { examId: string; studentId: string; marksObtained: string; grade?: string; remarks?: string; isAbsent: boolean }) {
    const [result] = await db.insert(examResults).values(data).returning();
    return result;
  }
}
