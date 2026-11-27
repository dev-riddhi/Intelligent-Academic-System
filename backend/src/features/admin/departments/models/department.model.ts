import { eq, desc, count } from "drizzle-orm";
import { db } from "../../../../db/index";
import { departments } from "../../../../db/schema/index";

export type Department = typeof departments.$inferSelect;
export type NewDepartment = typeof departments.$inferInsert;

export class DepartmentModel {
  static async findById(id: string) {
    return db.query.departments.findFirst({
      where: eq(departments.id, id),
      with: {
        programs: true,
        employees: true,
        subjects: true,
        courses: true,
      },
    });
  }

  static async findByCode(code: string) {
    return db.query.departments.findFirst({
      where: eq(departments.code, code),
    });
  }

  static async findMany(options?: { limit?: number; offset?: number }) {
    return db.query.departments.findMany({
      orderBy: [desc(departments.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        programs: true,
      },
    });
  }

  static async create(data: NewDepartment) {
    const [created] = await db.insert(departments).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewDepartment>) {
    const [updated] = await db
      .update(departments)
      .set(data)
      .where(eq(departments.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(departments)
      .where(eq(departments.id, id))
      .returning({ id: departments.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(departments);
    return result.total;
  }
}
