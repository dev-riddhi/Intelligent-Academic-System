import { Context } from "hono";
import { desc, eq } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { db } from "../../../db/index";
import {
  studentCourseRegistrations,
  timetables,
} from "../../../db/schema/index";

export class CoordinatorController {
  static async listRoutines(c: Context<AppEnv>) {
    const data = await db.query.timetables.findMany({
      orderBy: [desc(timetables.createdAt)],
      limit: 100,
      with: { class: true, subject: true, faculty: true, room: true },
    });
    return c.json({ success: true, data });
  }

  static async createRoutine(c: Context<AppEnv>) {
    const user = c.get("user");
    const data = c.req.valid("json" as never) as {
      classId: string;
      subjectId: string;
      facultyId: string;
      academicYearId: string;
      roomId?: string;
      dayOfWeek:
        | "MONDAY"
        | "TUESDAY"
        | "WEDNESDAY"
        | "THURSDAY"
        | "FRIDAY"
        | "SATURDAY"
        | "SUNDAY";
      startTime: string;
      endTime: string;
      roomNumber?: string;
    };

    const [created] = await db
      .insert(timetables)
      .values({
        ...data,
        roomId: data.roomId ?? null,
        roomNumber: data.roomNumber ?? null,
        status: "DRAFT",
        createdBy: user.id,
      })
      .returning();

    return c.json({ success: true, data: created }, 201);
  }

  static async submitRoutine(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const routine = await db.query.timetables.findFirst({
      where: eq(timetables.id, id),
    });
    if (!routine) throw new AppError(404, "Class routine slot not found");
    if (routine.status !== "DRAFT" && routine.status !== "REJECTED") {
      throw new AppError(
        400,
        `Only DRAFT or REJECTED routines can be submitted for HoD approval (current: '${routine.status}')`
      );
    }

    const [updated] = await db
      .update(timetables)
      .set({ status: "PENDING_HOD_APPROVAL", updatedAt: new Date() })
      .where(eq(timetables.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }

  static async listRegistrations(c: Context<AppEnv>) {
    const data = await db.query.studentCourseRegistrations.findMany({
      orderBy: [desc(studentCourseRegistrations.createdAt)],
      limit: 50,
      with: { enrollment: true, subject: true },
    });
    return c.json({ success: true, data });
  }

  static async approveRegistration(c: Context<AppEnv>) {
    const user = c.get("user");
    const id = c.req.param("id")!;
    const existing = await db.query.studentCourseRegistrations.findFirst({
      where: eq(studentCourseRegistrations.id, id),
    });
    if (!existing) throw new AppError(404, "Course registration not found");
    if (existing.status !== "ADVISOR_PENDING") {
      throw new AppError(
        400,
        `Only ADVISOR_PENDING registrations can be advisor-approved (current: '${existing.status}')`
      );
    }

    const [updated] = await db
      .update(studentCourseRegistrations)
      .set({
        status: "ADVISOR_APPROVED",
        approvedBy: user.id,
        approvedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(studentCourseRegistrations.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }

  static async dropRegistration(c: Context<AppEnv>) {
    const user = c.get("user");
    const id = c.req.param("id")!;
    const existing = await db.query.studentCourseRegistrations.findFirst({
      where: eq(studentCourseRegistrations.id, id),
    });
    if (!existing) throw new AppError(404, "Course registration not found");

    const [updated] = await db
      .update(studentCourseRegistrations)
      .set({
        status: "DROPPED",
        approvedBy: user.id,
        approvedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(studentCourseRegistrations.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }
}
