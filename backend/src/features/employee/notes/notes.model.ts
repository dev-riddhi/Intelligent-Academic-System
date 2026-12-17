import { db } from "../../../db";
import { and, desc, eq, asc, isNotNull } from "drizzle-orm";
import { studentNotes as notes, classes, batches } from "../../../db/schema";
import { AppError } from "../../../middleware/error.middleware";
import type { Note } from "./notes.validator";

export class NotesModel {
  static classes() {
    return db.select({ id: classes.id, name: classes.name, section: classes.section, batch: batches.name })
      .from(classes).innerJoin(batches, eq(classes.batchId, batches.id)).orderBy(asc(classes.name));
  }

  static async list() {
    return db.select({
      id: notes.id, title: notes.title, body: notes.body, classId: notes.classId, updatedAt: notes.updatedAt,
    }).from(notes).where(isNotNull(notes.classId)).orderBy(desc(notes.updatedAt));
  }

  static async save(userId: string, data: Note, id?: string) {
    if (!id) {
      const [created] = await db.insert(notes).values({ ...data, authorId: userId }).returning();
      return created;
    }
    const [updated] = await db.update(notes).set(data)
      .where(and(eq(notes.id, id), isNotNull(notes.classId))).returning();
    if (!updated) throw new AppError(404, "Note not found");
    return updated;
  }

  static async remove(id: string) {
    const [deleted] = await db.delete(notes)
      .where(and(eq(notes.id, id), isNotNull(notes.classId))).returning({ id: notes.id });
    if (!deleted) throw new AppError(404, "Note not found");
    return deleted;
  }
}
