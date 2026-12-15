import { eq, desc } from "drizzle-orm";
import { db } from "../../db";
import { employees, semesters, subjects, timetables } from "../../db/schema";
import { AppError } from "../../middleware/error.middleware";
import type { TimetableInput } from "./timetable.validator";

const withDetails = { batch: { with: { program: true, academicYear: true } }, semester: true, subject: true, faculty: { with: { user: true } } } as const;

export class AdminTimetableModel {
  static list() { return db.query.timetables.findMany({ orderBy: [desc(timetables.createdAt)], with: withDetails }); }
  static listTeachers() { return db.query.employees.findMany({ where: eq(employees.isFaculty, true), with: { user: true } }); }
  static listSubjects() { return db.query.subjects.findMany({ orderBy: [desc(subjects.createdAt)] }); }

  private static async assertSlotAvailable(slot: TimetableInput, excludeId?: string) {
    if (slot.startTime >= slot.endTime) throw new AppError(400, "End time must be after start time");
    const semester = await db.query.semesters.findFirst({ where: eq(semesters.id, slot.semesterId) });
    if (!semester || semester.batchId !== slot.batchId) throw new AppError(400, "Semester must belong to the selected batch");
    const teacher = await db.query.employees.findFirst({ where: eq(employees.id, slot.facultyId) });
    if (!teacher?.isFaculty) throw new AppError(400, "Selected employee is not a teaching profile");
    const sameDay = await db.query.timetables.findMany({ where: eq(timetables.dayOfWeek, slot.dayOfWeek) });
    const collision = sameDay.find((entry) => entry.id !== excludeId && slot.startTime < entry.endTime && slot.endTime > entry.startTime && ((entry.batchId === slot.batchId && entry.semesterId === slot.semesterId) || entry.facultyId === slot.facultyId));
    if (collision) throw new AppError(409, "This batch or teacher already has a session during that time");
  }

  static async create(data: TimetableInput) {
    await this.assertSlotAvailable(data);
    const [created] = await db.insert(timetables).values(data).returning();
    return created;
  }
  static async update(id: string, data: Partial<TimetableInput>) {
    const existing = await db.query.timetables.findFirst({ where: eq(timetables.id, id) });
    if (!existing) return undefined;
    const merged = { ...existing, ...data } as TimetableInput;
    await this.assertSlotAvailable(merged, id);
    const [updated] = await db.update(timetables).set({ ...data, updatedAt: new Date() }).where(eq(timetables.id, id)).returning();
    return updated;
  }
  static delete(id: string) { return db.delete(timetables).where(eq(timetables.id, id)).returning({ id: timetables.id }).then(([row]) => row); }
}
