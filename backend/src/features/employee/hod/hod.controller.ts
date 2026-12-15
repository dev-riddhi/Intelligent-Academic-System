import { Context } from "hono";
import { desc, eq } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { db } from "../../../db/index";
import {
  facultyAssignments,
  studentCourseRegistrations,
  timetables,
} from "../../../db/schema/index";

export class HodController {
  static async listAssignments(c: Context<AppEnv>) {
    const data = await db.query.facultyAssignments.findMany({
      orderBy: [desc(facultyAssignments.createdAt)],
      limit: 50,
      with: { employee: true, subject: true, class: true, academicYear: true },
    });
    return c.json({ success: true, data });
  }

  static async createAssignment(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      employeeId: string;
      subjectId: string;
      classId: string;
      academicYearId: string;
      assignmentRole: "PRIMARY_FACULTY" | "CO_FACULTY" | "TA" | "LAB_INSTRUCTOR";
      isPrimary: boolean;
    };
    const [created] = await db
      .insert(facultyAssignments)
      .values(data)
      .returning();
    return c.json({ success: true, data: created }, 201);
  }

  static async listRoutines(c: Context<AppEnv>) {
    const status = c.req.query("status") as
      | "DRAFT"
      | "PENDING_HOD_APPROVAL"
      | "APPROVED"
      | "REJECTED"
      | undefined;

    const data = await db.query.timetables.findMany({
      where: status ? eq(timetables.status, status) : undefined,
      orderBy: [desc(timetables.createdAt)],
      limit: 100,
      with: { class: true, subject: true, faculty: true, room: true },
    });
    return c.json({ success: true, data });
  }

  static async approveRoutine(c: Context<AppEnv>) {
    const user = c.get("user");
    const id = c.req.param("id")!;

    const routine = await db.query.timetables.findFirst({
      where: eq(timetables.id, id),
    });
    if (!routine) throw new AppError(404, "Class routine slot not found");
    if (routine.status !== "PENDING_HOD_APPROVAL") {
      throw new AppError(
        400,
        `Routine must be PENDING_HOD_APPROVAL to approve (current: '${routine.status}')`
      );
    }

    const [updated] = await db
      .update(timetables)
      .set({
        status: "APPROVED",
        approvedBy: user.id,
        approvedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(timetables.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }

  static async rejectRoutine(c: Context<AppEnv>) {
    const user = c.get("user");
    const id = c.req.param("id")!;

    const routine = await db.query.timetables.findFirst({
      where: eq(timetables.id, id),
    });
    if (!routine) throw new AppError(404, "Class routine slot not found");
    if (routine.status !== "PENDING_HOD_APPROVAL") {
      throw new AppError(
        400,
        `Routine must be PENDING_HOD_APPROVAL to reject (current: '${routine.status}')`
      );
    }

    const [updated] = await db
      .update(timetables)
      .set({
        status: "REJECTED",
        approvedBy: user.id,
        approvedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(timetables.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }

  static async listCreditTransfers(c: Context<AppEnv>) {
    const data = await db.query.studentCourseRegistrations.findMany({
      where: eq(studentCourseRegistrations.status, "CREDIT_TRANSFERRED"),
      orderBy: [desc(studentCourseRegistrations.createdAt)],
      with: { enrollment: true, subject: true },
    });
    return c.json({ success: true, data });
  }
}
