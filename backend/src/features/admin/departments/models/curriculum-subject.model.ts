import { eq, and } from "drizzle-orm";
import { db } from "../../../../db/index";
import { curriculumSubjects } from "../../../../db/schema/index";

export type CurriculumSubject = typeof curriculumSubjects.$inferSelect;
export type NewCurriculumSubject = typeof curriculumSubjects.$inferInsert;

export class CurriculumSubjectModel {
  static async findByCurriculumId(curriculumId: string) {
    return db.query.curriculumSubjects.findMany({
      where: eq(curriculumSubjects.curriculumId, curriculumId),
      with: {
        subject: true,
        semester: true,
      },
    });
  }

  static async create(data: NewCurriculumSubject) {
    const [created] = await db.insert(curriculumSubjects).values(data).returning();
    return created;
  }

  static async delete(curriculumId: string, subjectId: string, semesterId: string) {
    const [deleted] = await db
      .delete(curriculumSubjects)
      .where(
        and(
          eq(curriculumSubjects.curriculumId, curriculumId),
          eq(curriculumSubjects.subjectId, subjectId),
          eq(curriculumSubjects.semesterId, semesterId)
        )
      )
      .returning();
    return deleted;
  }
}
