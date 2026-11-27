import { eq, desc, count } from "drizzle-orm";
import { db } from "../../../../db/index";
import { sections } from "../../../../db/schema/index";

export type Section = typeof sections.$inferSelect;
export type NewSection = typeof sections.$inferInsert;

export class SectionModel {
  static async findById(id: string) {
    return db.query.sections.findFirst({
      where: eq(sections.id, id),
      with: {
        batch: true,
      },
    });
  }

  static async findByBatchId(batchId: string) {
    return db.query.sections.findMany({
      where: eq(sections.batchId, batchId),
      orderBy: [desc(sections.createdAt)],
    });
  }

  static async findMany(options?: { limit?: number; offset?: number }) {
    return db.query.sections.findMany({
      orderBy: [desc(sections.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        batch: true,
      },
    });
  }

  static async create(data: NewSection) {
    const [created] = await db.insert(sections).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewSection>) {
    const [updated] = await db
      .update(sections)
      .set(data)
      .where(eq(sections.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(sections)
      .where(eq(sections.id, id))
      .returning({ id: sections.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(sections);
    return result.total;
  }
}
