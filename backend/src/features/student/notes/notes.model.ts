import { db } from "../../../db";
import { and, desc, eq, or, inArray } from "drizzle-orm";
import { studentNotes as notes, students, studentEnrollments, courses, semesters } from "../../../db/schema";
import { AppError } from "../../../middleware/error.middleware";
import type { Note } from "./notes.validator";

export class NotesModel {
  private static async student(userId: string) {
    const student = await db.query.students.findFirst({ where: eq(students.userId, userId), columns: { id: true } });
    if (!student) throw new AppError(404, "Student profile not found");
    return student.id;
  }

  private static activeClasses(studentId: string) {
    return db.select({ id: studentEnrollments.classId }).from(studentEnrollments)
      .where(and(eq(studentEnrollments.studentId, studentId), eq(studentEnrollments.status, "ACTIVE")));
  }

  static async list(userId: string) {
    const studentId = await this.student(userId);
    return db.select({
      id: notes.id, title: notes.title, body: notes.body, classId: notes.classId, updatedAt: notes.updatedAt,
      fileName: notes.fileName, semesterId: notes.semesterId, courseId: notes.courseId,
      courseName: courses.name, semesterName: semesters.name,
    }).from(notes)
      .leftJoin(courses, eq(notes.courseId, courses.id))
      .leftJoin(semesters, eq(notes.semesterId, semesters.id))
      .where(or(eq(notes.studentId, studentId), inArray(notes.classId, this.activeClasses(studentId))))
      .orderBy(desc(notes.updatedAt));
  }

  static async file(userId: string, id: string) {
    const studentId = await this.student(userId);
    const [note] = await db.select({ fileName: notes.fileName, fileKey: notes.fileKey }).from(notes)
      .where(and(eq(notes.id, id), inArray(notes.classId, this.activeClasses(studentId))));
    return note;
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
