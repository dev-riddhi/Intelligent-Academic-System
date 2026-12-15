import { eq, desc, and, isNull } from "drizzle-orm";
import { db } from "../db/index";
import { examResults } from "../db/schema/index";

export type ExamResult = typeof examResults.$inferSelect;
export type NewExamResult = typeof examResults.$inferInsert;

export class ExamResultModel {
  static async findById(id: string) {
    return db.query.examResults.findFirst({
      where: and(eq(examResults.id, id), isNull(examResults.deletedAt)),
      with: {
        exam: {
          with: {
            subject: true,
          },
        },
        student: true,
      },
    });
  }

  static async findByStudentId(studentId: string) {
    return db.query.examResults.findMany({
      where: and(
        eq(examResults.studentId, studentId),
        isNull(examResults.deletedAt)
      ),
      orderBy: [desc(examResults.createdAt)],
      with: {
        exam: {
          with: {
            subject: true,
          },
        },
      },
    });
  }

  static async findByExamId(examId: string) {
    return db.query.examResults.findMany({
      where: and(
        eq(examResults.examId, examId),
        isNull(examResults.deletedAt)
      ),
      with: {
        student: true,
      },
    });
  }

  static async create(data: NewExamResult) {
    const [created] = await db.insert(examResults).values(data).returning();
    return created;
  }

  static async createMany(data: NewExamResult[]) {
    return db.insert(examResults).values(data).returning();
  }

  static async update(id: string, data: Partial<NewExamResult>) {
    const [updated] = await db
      .update(examResults)
      .set(data)
      .where(eq(examResults.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .update(examResults)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(examResults.id, id), isNull(examResults.deletedAt)))
      .returning({ id: examResults.id });
    return deleted;
  }
}
