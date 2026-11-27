import { eq, desc } from "drizzle-orm";
import { db } from "../../../db/index";
import { studentDocuments } from "../../../db/schema/index";

export type StudentDocument = typeof studentDocuments.$inferSelect;
export type NewStudentDocument = typeof studentDocuments.$inferInsert;

export class StudentDocumentModel {
  static async findById(id: string) {
    return db.query.studentDocuments.findFirst({
      where: eq(studentDocuments.id, id),
      with: {
        student: true,
      },
    });
  }

  static async findByStudentId(studentId: string) {
    return db.query.studentDocuments.findMany({
      where: eq(studentDocuments.studentId, studentId),
      orderBy: [desc(studentDocuments.uploadedAt)],
    });
  }

  static async create(data: NewStudentDocument) {
    const [created] = await db.insert(studentDocuments).values(data).returning();
    return created;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(studentDocuments)
      .where(eq(studentDocuments.id, id))
      .returning({ id: studentDocuments.id });
    return deleted;
  }
}
