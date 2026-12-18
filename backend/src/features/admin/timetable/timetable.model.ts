import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "../../../db/index";
import { classes, courses, employees, rooms, subjects, timetables } from "../../../db/schema/index";
import type { TimetableInput, UpdateTimetableInput } from "./timetable.validator";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
const teacherName = { columns: { firstName: true, lastName: true } } as const;

const withDetails = {
  class: { with: { batch: { with: { program: true, academicYear: true } } } },
  batch: true,
  semester: true,
  subject: true,
  faculty: { with: { user: teacherName } },
  room: { with: { building: true } },
} as const;

export class AdminTimetableModel {
  static async list(filters?: { classId?: string; batchId?: string; semesterId?: string }) {
    const conditions = [];
    if (filters?.classId) conditions.push(eq(timetables.classId, filters.classId));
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
      with: { user: teacherName, department: true },
    });
  }

  private static async resolveSubject(tx: Transaction, slot: TimetableInput) {
    if (!slot.courseId) {
      if (!slot.subjectId) throw new Error("Select a subject.");
      return slot.subjectId;
    }

    const classRecord = await tx.query.classes.findFirst({ where: eq(classes.id, slot.classId) });
    if (!classRecord) throw new Error("The selected class no longer exists.");
    const course = await tx.query.courses.findFirst({ where: eq(courses.id, slot.courseId) });
    if (!course) throw new Error("The selected course no longer exists.");
    if (course.batchId && course.batchId !== classRecord.batchId) {
      throw new Error("This course is not assigned to the selected class's batch.");
    }

    // Timetables reference subjects. Create the course's subject only as part of a successful save.
    const { code, name, departmentId, credits } = course;
    const [created] = await tx.insert(subjects).values({ code, name, departmentId, credits })
      .onConflictDoNothing({ target: subjects.code }).returning({ id: subjects.id });
    if (created) return created.id;

    const subject = await tx.query.subjects.findFirst({ where: eq(subjects.code, code) });
    if (!subject || subject.departmentId !== departmentId || subject.name !== name) {
      throw new Error("A different subject already uses this course code.");
    }
    return subject.id;
  }

  private static async assertSlotAvailable(tx: Transaction, slot: TimetableInput, excludeId?: string) {
    if (slot.startTime.slice(0, 5) >= slot.endTime.slice(0, 5)) {
      throw new Error("The end time must be later than the start time.");
    }
    const classRecord = await tx.query.classes.findFirst({ where: eq(classes.id, slot.classId) });
    if (!classRecord) throw new Error("Choose an existing class.");
    const sameDay = await tx.query.timetables.findMany({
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

      if (row.classId === slot.classId) {
        throw new Error("This class already has a session in this time slot.");
      }
      if (row.facultyId === slot.facultyId) {
        throw new Error("Selected teacher is already scheduled in this time slot.");
      }
      if (slot.roomId && row.roomId && row.roomId === slot.roomId) {
        throw new Error("Selected room is already booked for another class in this day and time slot.");
      }
      if (
        slot.roomNumber
        && row.roomNumber
        && row.roomNumber.trim().toLowerCase() === slot.roomNumber.trim().toLowerCase()
      ) {
        throw new Error(`Room ${slot.roomNumber} is already occupied in this time slot.`);
      }
    }
  }

  private static async resolveRoomNumber(tx: Transaction, roomId?: string | null, roomNumber?: string | null) {
    if (!roomId) return roomNumber ?? null;
    const room = await tx.query.rooms.findFirst({
      where: eq(rooms.id, roomId),
      with: { building: true },
    });
    if (!room) throw new Error("Selected room no longer exists.");
    if (roomNumber) return roomNumber;
    return room.building?.code ? `${room.building.code}-${room.roomNumber}` : room.roomNumber;
  }

  static async create(data: TimetableInput) {
    return db.transaction(async (tx) => {
      await this.assertSlotAvailable(tx, data);
      const subjectId = await this.resolveSubject(tx, data);
      const resolvedRoomNumber = await this.resolveRoomNumber(tx, data.roomId, data.roomNumber);
      const classRecord = await tx.query.classes.findFirst({ where: eq(classes.id, data.classId) });
      const { courseId, ...fields } = data;
      const [created] = await tx
        .insert(timetables)
        .values({
          ...fields,
          roomNumber: resolvedRoomNumber,
          batchId: fields.batchId ?? classRecord?.batchId ?? null,
          semesterId: fields.semesterId ?? null,
          subjectId,
        })
        .returning();
      return tx.query.timetables.findFirst({ where: eq(timetables.id, created.id), with: withDetails });
    });
  }

  static async update(id: string, data: UpdateTimetableInput) {
    return db.transaction(async (tx) => {
      const existing = await tx.query.timetables.findFirst({ where: eq(timetables.id, id) });
      if (!existing) return null;
      const merged = { ...existing, ...data };
      await this.assertSlotAvailable(tx, merged, id);
      const subjectId = await this.resolveSubject(tx, merged);
      const resolvedRoomNumber = data.roomId !== undefined
        ? await this.resolveRoomNumber(tx, data.roomId, data.roomNumber)
        : data.roomNumber;
      const { courseId, ...fields } = data;
      await tx.update(timetables)
        .set({
          ...fields,
          ...(resolvedRoomNumber !== undefined ? { roomNumber: resolvedRoomNumber } : {}),
          subjectId,
          updatedAt: new Date(),
        })
        .where(eq(timetables.id, id));
      return tx.query.timetables.findFirst({ where: eq(timetables.id, id), with: withDetails });
    });
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(timetables)
      .where(eq(timetables.id, id))
      .returning({ id: timetables.id });
    return deleted;
  }
}
