import { eq, desc, count, and } from "drizzle-orm";
import { db } from "../../../../db/index";
import { classes } from "../../../../db/schema/index";

export type Class = typeof classes.$inferSelect;
export type NewClass = typeof classes.$inferInsert;

export class ClassModel {
  static async findById(id: string) {
    return db.query.classes.findFirst({
      where: eq(classes.id, id),
      with: {
        program: true,
        academicYear: true,
        enrollments: true,
        facultyAssignments: true,
        timetables: true,
      },
    });
  }

  static async findMany(options?: {
    programId?: string;
    academicYearId?: string;
    semester?: number;
    limit?: number;
    offset?: number;
  }) {
    const conditions = [];
    if (options?.programId) conditions.push(eq(classes.programId, options.programId));
    if (options?.academicYearId) conditions.push(eq(classes.academicYearId, options.academicYearId));
    if (options?.semester) conditions.push(eq(classes.semester, options.semester));

    return db.query.classes.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [desc(classes.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        program: true,
        academicYear: true,
      },
    });
  }

  static async create(data: NewClass) {
    const [created] = await db.insert(classes).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewClass>) {
    const [updated] = await db
      .update(classes)
      .set(data)
      .where(eq(classes.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(classes)
      .where(eq(classes.id, id))
      .returning({ id: classes.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(classes);
    return result.total;
  }
}
