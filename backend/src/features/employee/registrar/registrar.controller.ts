import { Context } from "hono";
import { desc, eq } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { db } from "../../../db/index";
import {
  academicYears,
  rooms,
  studentCourseRegistrations,
  studentEnrollments,
} from "../../../db/schema/index";

export class RegistrarController {
  static async listRooms(c: Context<AppEnv>) {
    const data = await db.query.rooms.findMany({
      orderBy: [desc(rooms.createdAt)],
    });
    return c.json({ success: true, data });
  }

  static async createRoom(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      building: string;
      roomNumber: string;
      capacity: number;
      roomType: "CLASSROOM" | "LAB" | "EXAM_HALL" | "AUDITORIUM";
      isAvailable: boolean;
    };
    const [created] = await db.insert(rooms).values(data).returning();
    return c.json({ success: true, data: created }, 201);
  }

  static async listAcademicYears(c: Context<AppEnv>) {
    const data = await db.query.academicYears.findMany({
      orderBy: [desc(academicYears.startDate)],
    });
    return c.json({ success: true, data });
  }

  static async listEnrollments(c: Context<AppEnv>) {
    const data = await db.query.studentEnrollments.findMany({
      orderBy: [desc(studentEnrollments.enrollmentDate)],
      limit: 50,
      with: { student: true, program: true, academicYear: true, semester: true, class: true },
    });
    return c.json({ success: true, data });
  }

  static async createEnrollment(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      studentId: string;
      programId: string;
      academicYearId: string;
      semesterId?: string;
      classId?: string;
      enrollmentDate: string;
    };
    const [created] = await db
      .insert(studentEnrollments)
      .values({
        studentId: data.studentId,
        programId: data.programId,
        academicYearId: data.academicYearId,
        semesterId: data.semesterId ?? null,
        classId: data.classId ?? null,
        enrollmentDate: data.enrollmentDate,
        status: "ACTIVE",
      })
      .returning();
    return c.json({ success: true, data: created }, 201);
  }

  static async listRegistrations(c: Context<AppEnv>) {
    const data = await db.query.studentCourseRegistrations.findMany({
      orderBy: [desc(studentCourseRegistrations.createdAt)],
      limit: 50,
      with: { enrollment: true, subject: true },
    });
    return c.json({ success: true, data });
  }

  static async confirmRegistration(c: Context<AppEnv>) {
    const user = c.get("user");
    const id = c.req.param("id")!;
    const body = c.req.valid("json" as never) as {
      status: "REGISTERED" | "CREDIT_TRANSFERRED";
      remarks?: string;
    };

    const existing = await db.query.studentCourseRegistrations.findFirst({
      where: eq(studentCourseRegistrations.id, id),
    });
    if (!existing) throw new AppError(404, "Course registration not found");

    if (existing.status !== "ADVISOR_APPROVED" && body.status === "REGISTERED") {
      throw new AppError(
        400,
        `Registration must be ADVISOR_APPROVED before final registration (current: '${existing.status}')`
      );
    }

    const [updated] = await db
      .update(studentCourseRegistrations)
      .set({
        status: body.status,
        approvedBy: user.id,
        approvedAt: new Date(),
        ...(body.remarks !== undefined ? { remarks: body.remarks } : {}),
        updatedAt: new Date(),
      })
      .where(eq(studentCourseRegistrations.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }
}
