import { eq, desc, count, and, isNull } from "drizzle-orm";
import { db } from "../../../../db/index";
import { programs } from "../../../../db/schema/index";

export type Program = typeof programs.$inferSelect;
export type NewProgram = typeof programs.$inferInsert;

export class ProgramModel {
  static async findById(id: string) {
    return db.query.programs.findFirst({
      where: and(eq(programs.id, id), isNull(programs.deletedAt)),
      with: {
        department: true,
        classes: true,
        courses: true,
        batches: true,
      },
    });
  }

  static async findByCode(code: string) {
    return db.query.programs.findFirst({
      where: and(eq(programs.code, code), isNull(programs.deletedAt)),
    });
  }

  static async findByDepartmentId(departmentId: string) {
    return db.query.programs.findMany({
      where: and(
        eq(programs.departmentId, departmentId),
        isNull(programs.deletedAt)
      ),
      orderBy: [desc(programs.createdAt)],
    });
  }

  static async findMany(options?: { limit?: number; offset?: number }) {
    return db.query.programs.findMany({
      where: isNull(programs.deletedAt),
      orderBy: [desc(programs.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        department: true,
      },
    });
  }

  static async create(data: NewProgram) {
    const [created] = await db.insert(programs).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewProgram>) {
    const [updated] = await db
      .update(programs)
      .set(data)
      .where(eq(programs.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .update(programs)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(programs.id, id), isNull(programs.deletedAt)))
      .returning({ id: programs.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db
      .select({ total: count() })
      .from(programs)
      .where(isNull(programs.deletedAt));
    return result.total;
  }
}
