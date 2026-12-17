import { db } from "../../../db";
import { and, desc, eq, or } from "drizzle-orm";
import { studentNotes as notes, students, studentEnrollments } from "../../../db/schema";
import { AppError } from "../../../middleware/error.middleware";
import type { Note } from "./notes.validator";

export class NotesModel {
  private static async student(userId: string) {
    const student = await db.query.students.findFirst({ where: eq(students.userId, userId), columns: { id: true } });
    if (!student) throw new AppError(404, "Student profile not found");
    return student.id;
  }

  static async list(userId: string) {
    const studentId = await this.student(userId);
    const enrollment = await db.query.studentEnrollments.findFirst({
      where: and(eq(studentEnrollments.studentId, studentId), eq(studentEnrollments.status, "ACTIVE")),
      columns: { classId: true },
    });
    return db.select({
      id: notes.id, title: notes.title, body: notes.body, classId: notes.classId, updatedAt: notes.updatedAt,
    }).from(notes).where(or(
      eq(notes.studentId, studentId),
      enrollment?.classId ? eq(notes.classId, enrollment.classId) : undefined
    )).orderBy(desc(notes.updatedAt));
  }

  static async save(userId: string, data: Note, id?: string) {
    const studentId = await this.student(userId);
    if (!id) {
      const [created] = await db.insert(notes).values({ ...data, studentId, authorId: userId }).returning();
      return created;
    }
    const [updated] = await db.update(notes).set(data)
      .where(and(eq(notes.id, id), eq(notes.studentId, studentId))).returning();
    if (!updated) throw new AppError(404, "Note not found");
    return updated;
  }

  static async remove(userId: string, id: string) {
    const studentId = await this.student(userId);
    const [deleted] = await db.delete(notes)
      .where(and(eq(notes.id, id), eq(notes.studentId, studentId))).returning({ id: notes.id });
    if (!deleted) throw new AppError(404, "Note not found");
    return deleted;
  }
}
