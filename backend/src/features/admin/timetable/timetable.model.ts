import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "../../../db/index";
import { employees, semesters, subjects, timetables } from "../../../db/schema/index";
import type { TimetableInput, UpdateTimetableInput } from "./timetable.validator";

const withDetails = {
  batch: { with: { program: true, academicYear: true } },
  semester: true,
  subject: true,
  faculty: { with: { user: true } },
} as const;

export class AdminTimetableModel {
  static async list(filters?: { batchId?: string; semesterId?: string }) {
    const conditions = [];
    if (filters?.batchId) conditions.push(eq(timetables.batchId, filters.batchId));
    if (filters?.semesterId) conditions.push(eq(timetables.semesterId, filters.semesterId));

    return db.query.timetables.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [desc(timetables.createdAt)],
      with: withDetails,
    });
  }

  static async findById(id: string) {
    return db.query.timetables.findFirst({
      where: eq(timetables.id, id),
      with: withDetails,
    });
  }

  static async listSubjects() {
    return db.select().from(subjects).orderBy(asc(subjects.name));
  }

  static async listTeachers() {
    return db.query.employees.findMany({
      where: eq(employees.isFaculty, true),
      with: { user: true, department: true },
    });
  }

  private static async assertSlotAvailable(slot: TimetableInput, excludeId?: string) {
    const sameDay = await db.query.timetables.findMany({
      where: eq(timetables.dayOfWeek, slot.dayOfWeek),
    });

    const newStart = slot.startTime.slice(0, 5);
    const newEnd = slot.endTime.slice(0, 5);

    for (const row of sameDay) {
      if (excludeId && row.id === excludeId) continue;
      const rowStart = row.startTime.slice(0, 5);
      const rowEnd = row.endTime.slice(0, 5);
      const overlaps = newStart < rowEnd && newEnd > rowStart;
      if (!overlaps) continue;

      if (row.batchId === slot.batchId && row.semesterId === slot.semesterId) {
        throw new Error("Batch & semester already has a session in this time slot.");
      }
      if (row.facultyId === slot.facultyId) {
        throw new Error("Selected teacher is already scheduled in this time slot.");
      }
      if (slot.roomNumber && row.roomNumber && row.roomNumber === slot.roomNumber) {
        throw new Error(`Room ${slot.roomNumber} is already occupied in this time slot.`);
      }
    }
  }

  static async create(data: TimetableInput) {
    await this.assertSlotAvailable(data);
    const [created] = await db.insert(timetables).values(data).returning();
    return this.findById(created.id);
  }

  static async update(id: string, data: UpdateTimetableInput) {
    const existing = await db.query.timetables.findFirst({
      where: eq(timetables.id, id),
    });
    if (!existing) return null;

    const merged = { ...existing, ...data } as TimetableInput;
    await this.assertSlotAvailable(merged, id);

    await db
      .update(timetables)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(timetables.id, id));

    return this.findById(id);
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(timetables)
      .where(eq(timetables.id, id))
      .returning({ id: timetables.id });
    return deleted;
  }
}
