import { eq, desc } from "drizzle-orm";
import { db } from "../../../db/index";
import { examResults } from "../../../db/schema/index";

export type ExamResult = typeof examResults.$inferSelect;
export type NewExamResult = typeof examResults.$inferInsert;

export class ExamResultModel {
  static async findById(id: string) {
    return db.query.examResults.findFirst({
      where: eq(examResults.id, id),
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
      where: eq(examResults.studentId, studentId),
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
      where: eq(examResults.examId, examId),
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
      .delete(examResults)
      .where(eq(examResults.id, id))
      .returning({ id: examResults.id });
    return deleted;
  }
}

