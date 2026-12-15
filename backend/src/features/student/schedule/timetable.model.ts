import { eq, asc, and } from "drizzle-orm";
import { db } from "../../../db/index";
import { timetables } from "../../../db/schema/index";

export type Timetable = typeof timetables.$inferSelect;
export type NewTimetable = typeof timetables.$inferInsert;

export class TimetableModel {
  static async findById(id: string) {
    return db.query.timetables.findFirst({
      where: eq(timetables.id, id),
      with: {
        class: true,
        subject: true,
        faculty: true,
        academicYear: true,
      },
    });
  }

  static async findByClassId(classId: string) {
    return db.query.timetables.findMany({
      where: and(
        eq(timetables.classId, classId),
        eq(timetables.status, "APPROVED")
      ),
      orderBy: [asc(timetables.dayOfWeek), asc(timetables.startTime)],
      with: {
        subject: true,
        faculty: true,
      },
    });
  }

  static async findByFacultyId(facultyId: string) {
    return db.query.timetables.findMany({
      where: eq(timetables.facultyId, facultyId),
      orderBy: [asc(timetables.dayOfWeek), asc(timetables.startTime)],
      with: {
        class: true,
        subject: true,
      },
    });
  }

  static async findMany(options?: {
    classId?: string;
    facultyId?: string;
    academicYearId?: string;
  }) {
    const conditions = [];
    if (options?.classId) conditions.push(eq(timetables.classId, options.classId));
    if (options?.facultyId) conditions.push(eq(timetables.facultyId, options.facultyId));
    if (options?.academicYearId) conditions.push(eq(timetables.academicYearId, options.academicYearId));

    return db.query.timetables.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [asc(timetables.dayOfWeek), asc(timetables.startTime)],
      with: {
        class: true,
        subject: true,
        faculty: true,
      },
    });
  }

  static async create(data: NewTimetable) {
    const [created] = await db.insert(timetables).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewTimetable>) {
    const [updated] = await db
      .update(timetables)
      .set(data)
      .where(eq(timetables.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(timetables)
      .where(eq(timetables.id, id))
      .returning({ id: timetables.id });
    return deleted;
  }
}
