import { eq, desc, count, and } from "drizzle-orm";
import { db } from "../../../../db/index";
import { curriculums } from "../../../../db/schema/index";

export type Curriculum = typeof curriculums.$inferSelect;
export type NewCurriculum = typeof curriculums.$inferInsert;

export class CurriculumModel {
  static async findById(id: string) {
    return db.query.curriculums.findFirst({
      where: eq(curriculums.id, id),
      with: {
        program: true,
        academicYear: true,
        curriculumSubjects: {
          with: {
            subject: true,
            semester: true,
          },
        },
      },
    });
  }

  static async findMany(options?: {
    programId?: string;
    academicYearId?: string;
    limit?: number;
    offset?: number;
  }) {
    const conditions = [];
    if (options?.programId) conditions.push(eq(curriculums.programId, options.programId));
    if (options?.academicYearId) conditions.push(eq(curriculums.academicYearId, options.academicYearId));

    return db.query.curriculums.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [desc(curriculums.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        program: true,
        academicYear: true,
      },
    });
  }

  static async create(data: NewCurriculum) {
    const [created] = await db.insert(curriculums).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewCurriculum>) {
    const [updated] = await db
      .update(curriculums)
      .set(data)
      .where(eq(curriculums.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(curriculums)
      .where(eq(curriculums.id, id))
      .returning({ id: curriculums.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(curriculums);
    return result.total;
  }
}
