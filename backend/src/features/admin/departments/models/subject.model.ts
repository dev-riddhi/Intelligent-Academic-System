import { eq, desc, count } from "drizzle-orm";
import { db } from "../../../../db/index";
import { subjects } from "../../../../db/schema/index";

export type Subject = typeof subjects.$inferSelect;
export type NewSubject = typeof subjects.$inferInsert;

export class SubjectModel {
  static async findById(id: string) {
    return db.query.subjects.findFirst({
      where: eq(subjects.id, id),
      with: {
        department: true,
        curriculumSubjects: true,
        facultyAssignments: true,
      },
    });
  }

  static async findByCode(code: string) {
    return db.query.subjects.findFirst({
      where: eq(subjects.code, code),
    });
  }

  static async findByDepartmentId(departmentId: string) {
    return db.query.subjects.findMany({
      where: eq(subjects.departmentId, departmentId),
      orderBy: [desc(subjects.createdAt)],
    });
  }

  static async findMany(options?: { limit?: number; offset?: number }) {
    return db.query.subjects.findMany({
      orderBy: [desc(subjects.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        department: true,
      },
    });
  }

  static async create(data: NewSubject) {
    const [created] = await db.insert(subjects).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewSubject>) {
    const [updated] = await db
      .update(subjects)
      .set(data)
      .where(eq(subjects.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(subjects)
      .where(eq(subjects.id, id))
      .returning({ id: subjects.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(subjects);
    return result.total;
  }
}
