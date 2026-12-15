import { eq, asc, and } from "drizzle-orm";
import { db } from "../../../db/index";
import { academicYears, timetables } from "../../../db/schema/index";

export type Timetable = typeof timetables.$inferSelect;
export type NewTimetable = typeof timetables.$inferInsert;

const timetableRelations = {
  batch: true,
  semester: true,
  subject: true,
  faculty: { with: { user: true } },
} as const;

export class TimetableModel {
  static async findCurrentAcademicYear() {
    return db.query.academicYears.findFirst({ where: eq(academicYears.isCurrent, true) });
  }
  static async findById(id: string) {
    return db.query.timetables.findFirst({ where: eq(timetables.id, id), with: timetableRelations });
  }

  static async findByBatchAndSemester(batchId: string, semesterId: string) {
    return db.query.timetables.findMany({
      where: and(eq(timetables.batchId, batchId), eq(timetables.semesterId, semesterId)),
      orderBy: [asc(timetables.dayOfWeek), asc(timetables.startTime)],
      with: timetableRelations,
    });
  }

  static async findByFacultyId(facultyId: string) {
    return db.query.timetables.findMany({
      where: eq(timetables.facultyId, facultyId),
      orderBy: [asc(timetables.dayOfWeek), asc(timetables.startTime)],
      with: timetableRelations,
    });
  }

  static async findMany(options?: { batchId?: string; semesterId?: string; facultyId?: string }) {
    const conditions = [];
    if (options?.batchId) conditions.push(eq(timetables.batchId, options.batchId));
    if (options?.semesterId) conditions.push(eq(timetables.semesterId, options.semesterId));
    if (options?.facultyId) conditions.push(eq(timetables.facultyId, options.facultyId));
    return db.query.timetables.findMany({
      where: conditions.length ? and(...conditions) : undefined,
      orderBy: [asc(timetables.dayOfWeek), asc(timetables.startTime)],
      with: timetableRelations,
    });
  }

  static async create(data: NewTimetable) {
    const [created] = await db.insert(timetables).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewTimetable>) {
    const [updated] = await db.update(timetables).set({ ...data, updatedAt: new Date() }).where(eq(timetables.id, id)).returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db.delete(timetables).where(eq(timetables.id, id)).returning({ id: timetables.id });
    return deleted;
  }
}

