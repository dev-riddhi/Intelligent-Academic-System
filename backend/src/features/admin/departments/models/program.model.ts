import { eq, desc, count } from "drizzle-orm";
import { db } from "../../../../db/index";
import { programs } from "../../../../db/schema/index";

export type Program = typeof programs.$inferSelect;
export type NewProgram = typeof programs.$inferInsert;

export class ProgramModel {
  static async findById(id: string) {
    return db.query.programs.findFirst({
      where: eq(programs.id, id),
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
      where: eq(programs.code, code),
    });
  }

  static async findByDepartmentId(departmentId: string) {
    return db.query.programs.findMany({
      where: eq(programs.departmentId, departmentId),
      orderBy: [desc(programs.createdAt)],
    });
  }

  static async findMany(options?: { limit?: number; offset?: number }) {
    return db.query.programs.findMany({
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
      .delete(programs)
      .where(eq(programs.id, id))
      .returning({ id: programs.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(programs);
    return result.total;
  }
}
