import { eq, asc, count } from "drizzle-orm";
import { db } from "../../../../db/index";
import { semesters } from "../../../../db/schema/index";

export type Semester = typeof semesters.$inferSelect;
export type NewSemester = typeof semesters.$inferInsert;

export class SemesterModel {
  static async findById(id: string) {
    return db.query.semesters.findFirst({
      where: eq(semesters.id, id),
    });
  }

  static async findByNumber(num: number) {
    return db.query.semesters.findFirst({
      where: eq(semesters.number, num),
    });
  }

  static async findMany(options?: { limit?: number; offset?: number }) {
    return db.query.semesters.findMany({
      orderBy: [asc(semesters.number)],
      limit: options?.limit,
      offset: options?.offset,
    });
  }

  static async create(data: NewSemester) {
    const [created] = await db.insert(semesters).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewSemester>) {
    const [updated] = await db
      .update(semesters)
      .set(data)
      .where(eq(semesters.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(semesters)
      .where(eq(semesters.id, id))
      .returning({ id: semesters.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(semesters);
    return result.total;
  }
}
