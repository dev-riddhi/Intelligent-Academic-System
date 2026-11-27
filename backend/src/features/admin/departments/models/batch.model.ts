import { eq, desc, count } from "drizzle-orm";
import { db } from "../../../../db/index";
import { batches } from "../../../../db/schema/index";

export type Batch = typeof batches.$inferSelect;
export type NewBatch = typeof batches.$inferInsert;

export class BatchModel {
  static async findById(id: string) {
    return db.query.batches.findFirst({
      where: eq(batches.id, id),
      with: {
        program: true,
        academicYear: true,
        sections: true,
      },
    });
  }

  static async findByProgramId(programId: string) {
    return db.query.batches.findMany({
      where: eq(batches.programId, programId),
      orderBy: [desc(batches.createdAt)],
      with: {
        academicYear: true,
        sections: true,
      },
    });
  }

  static async findMany(options?: { limit?: number; offset?: number }) {
    return db.query.batches.findMany({
      orderBy: [desc(batches.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        program: true,
        academicYear: true,
      },
    });
  }

  static async create(data: NewBatch) {
    const [created] = await db.insert(batches).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewBatch>) {
    const [updated] = await db
      .update(batches)
      .set(data)
      .where(eq(batches.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(batches)
      .where(eq(batches.id, id))
      .returning({ id: batches.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(batches);
    return result.total;
  }
}
