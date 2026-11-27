import { eq, desc, count } from "drizzle-orm";
import { db } from "../../../../db/index";
import { academicYears } from "../../../../db/schema/index";

export type AcademicYear = typeof academicYears.$inferSelect;
export type NewAcademicYear = typeof academicYears.$inferInsert;

export class AcademicYearModel {
  static async findById(id: string) {
    return db.query.academicYears.findFirst({
      where: eq(academicYears.id, id),
      with: {
        classes: true,
        batches: true,
        curriculums: true,
      },
    });
  }

  static async findCurrent() {
    return db.query.academicYears.findFirst({
      where: eq(academicYears.isCurrent, true),
    });
  }

  static async findMany(options?: { limit?: number; offset?: number }) {
    return db.query.academicYears.findMany({
      orderBy: [desc(academicYears.startDate)],
      limit: options?.limit,
      offset: options?.offset,
    });
  }

  static async create(data: NewAcademicYear) {
    const [created] = await db.insert(academicYears).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewAcademicYear>) {
    const [updated] = await db
      .update(academicYears)
      .set(data)
      .where(eq(academicYears.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(academicYears)
      .where(eq(academicYears.id, id))
      .returning({ id: academicYears.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(academicYears);
    return result.total;
  }
}
