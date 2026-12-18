import { eq, desc, asc, count, and } from "drizzle-orm";
import { db } from "../../../db/index";
import { batches, courses, departments, semesters } from "../../../db/schema/index";

export type Course = typeof courses.$inferSelect;
export type NewCourse = typeof courses.$inferInsert;

export class CourseModel {
  static async findById(id: string) {
    return db.query.courses.findFirst({
      where: eq(courses.id, id),
      with: {
        department: true,
        batch: true,
        semester: true,
      },
    });
  }

  static async findByCode(code: string) {
    return db.query.courses.findFirst({
      where: eq(courses.code, code),
      with: {
        department: true,
        batch: true,
        semester: true,
      },
    });
  }

  static async findMany(options?: {
    departmentId?: string;
    limit?: number;
    offset?: number;
  }) {
    const conditions = [];
    if (options?.departmentId) conditions.push(eq(courses.departmentId, options.departmentId));

    return db.query.courses.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [desc(courses.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        department: true,
        batch: true,
        semester: true,
      },
    });
  }

  static async getOptions() {
    const [deptList, batchList, semesterList] = await Promise.all([
      db.query.departments.findMany({ orderBy: [asc(departments.name)] }),
      db.query.batches.findMany({
        orderBy: [desc(batches.createdAt)],
        with: { program: true, academicYear: true, semesters: true },
      }),
      db.query.semesters.findMany({
        orderBy: [asc(semesters.number)],
        with: { batch: true },
      }),
    ]);
    return { departments: deptList, batches: batchList, semesters: semesterList };
  }

  static async create(data: NewCourse) {
    const [created] = await db.insert(courses).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewCourse>) {
    const [updated] = await db
      .update(courses)
      .set(data)
      .where(eq(courses.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(courses)
      .where(eq(courses.id, id))
      .returning({ id: courses.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(courses);
    return result.total;
  }
}
