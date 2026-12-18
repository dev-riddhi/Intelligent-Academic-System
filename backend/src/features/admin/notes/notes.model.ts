import { db } from "../../../db";
import { and, desc, eq, asc, isNotNull, isNull, or } from "drizzle-orm";
import { studentNotes as notes, classes, batches, courses, semesters } from "../../../db/schema";
import { AppError } from "../../../middleware/error.middleware";
import type { Note } from "./notes.validator";

export class AdminNotesModel {
  static classes() {
    return db.select({ id: classes.id, batchId: classes.batchId, name: classes.name, section: classes.section, batch: batches.name })
      .from(classes).innerJoin(batches, eq(classes.batchId, batches.id)).orderBy(asc(classes.name));
  }

  static async options() {
    const [terms, offerings] = await Promise.all([
      db.select({ id: semesters.id, batchId: semesters.batchId, name: semesters.name })
        .from(semesters).orderBy(asc(semesters.number)),
      db.select({ id: courses.id, batchId: courses.batchId, semesterId: courses.semesterId,
        name: courses.name, code: courses.code }).from(courses).orderBy(asc(courses.name)),
    ]);
    return { semesters: terms, courses: offerings };
  }

  static async target(classId: string, semesterId: string, courseId: string) {
    const [target] = await db.select({ batchId: classes.batchId }).from(classes)
      .innerJoin(semesters, eq(semesters.batchId, classes.batchId))
      .innerJoin(courses, and(or(isNull(courses.batchId), eq(courses.batchId, classes.batchId)),
        or(isNull(courses.semesterId), eq(courses.semesterId, semesters.id))))
      .where(and(eq(classes.id, classId), eq(semesters.id, semesterId), eq(courses.id, courseId)));
    if (!target) throw new AppError(400, "Select a semester and course for this class's batch.");
    return target.batchId;
  }

  static file(id: string) {
    return db.query.studentNotes.findFirst({
      where: and(eq(notes.id, id), isNotNull(notes.classId)),
      columns: { fileKey: true, fileName: true },
    });
  }

  static async list() {
    return db.select({
      id: notes.id, fileName: notes.fileName, semesterId: notes.semesterId, courseId: notes.courseId, title: notes.title, body: notes.body, classId: notes.classId, updatedAt: notes.updatedAt,
      courseName: courses.name, semesterName: semesters.name,
    }).from(notes)
      .leftJoin(courses, eq(notes.courseId, courses.id))
      .leftJoin(semesters, eq(notes.semesterId, semesters.id))
      .where(isNotNull(notes.classId)).orderBy(desc(notes.updatedAt));
  }

  static async save(userId: string, data: Note & Partial<Pick<typeof notes.$inferInsert, "fileKey" | "fileName" | "semesterId" | "courseId">>, id?: string) {
    if (!id) {
      const [created] = await db.insert(notes).values({ ...data, authorId: userId }).returning();
      return created;
    }
    if (!data.body && !(await this.file(id))?.fileKey) throw new AppError(400, "Enter note content.");
    const [updated] = await db.update(notes).set({ ...data, updatedAt: new Date() })
      .where(and(eq(notes.id, id), isNotNull(notes.classId), or(isNull(notes.fileKey), eq(notes.classId, data.classId)))).returning();
    if (!updated) throw new AppError(404, "Note not found");
    return updated;
  }

  static async remove(id: string) {
    const [deleted] = await db.delete(notes)
      .where(and(eq(notes.id, id), isNotNull(notes.classId))).returning({ id: notes.id, fileKey: notes.fileKey });
    if (!deleted) throw new AppError(404, "Note not found");
    return deleted;
  }
}
