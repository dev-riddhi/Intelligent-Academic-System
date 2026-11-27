import { eq, desc, count, and } from "drizzle-orm";
import { db } from "../../../../db/index";
import { exams } from "../../../../db/schema/index";

export type Exam = typeof exams.$inferSelect;
export type NewExam = typeof exams.$inferInsert;

export class ExamModel {
  static async findById(id: string) {
    return db.query.exams.findFirst({
      where: eq(exams.id, id),
      with: {
        subject: true,
        academicYear: true,
        examResults: true,
      },
    });
  }

  static async findMany(options?: {
    academicYearId?: string;
    subjectId?: string;
    limit?: number;
    offset?: number;
  }) {
    const conditions = [];
    if (options?.academicYearId) conditions.push(eq(exams.academicYearId, options.academicYearId));
    if (options?.subjectId) conditions.push(eq(exams.subjectId, options.subjectId));

    return db.query.exams.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [desc(exams.date)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        subject: true,
        academicYear: true,
      },
    });
  }

  static async create(data: NewExam) {
    const [created] = await db.insert(exams).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewExam>) {
    const [updated] = await db
      .update(exams)
      .set(data)
      .where(eq(exams.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(exams)
      .where(eq(exams.id, id))
      .returning({ id: exams.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(exams);
    return result.total;
  }
}
