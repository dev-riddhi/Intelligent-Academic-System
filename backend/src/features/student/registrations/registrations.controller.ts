import { Context } from "hono";
import { and, desc, eq, inArray } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { db } from "../../../db/index";
import {
  studentCourseRegistrations,
  studentEnrollments,
} from "../../../db/schema/index";
import { StudentModel } from "../../../models/index";

export class StudentRegistrationsController {
  static async listRegistrations(c: Context<AppEnv>) {
    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const enrollmentIds = (student.enrollments ?? []).map((e) => e.id);
    if (enrollmentIds.length === 0) {
      return c.json({ success: true, data: [] });
    }

    const data = await db.query.studentCourseRegistrations.findMany({
      where: inArray(studentCourseRegistrations.enrollmentId, enrollmentIds),
      orderBy: [desc(studentCourseRegistrations.createdAt)],
      with: { enrollment: true, subject: true },
    });

    return c.json({ success: true, data });
  }

  static async requestRegistration(c: Context<AppEnv>) {
    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const data = c.req.valid("json" as never) as {
      enrollmentId: string;
      subjectId: string;
      remarks?: string;
    };

    const enrollment = await db.query.studentEnrollments.findFirst({
      where: and(
        eq(studentEnrollments.id, data.enrollmentId),
        eq(studentEnrollments.studentId, student.id)
      ),
    });
    if (!enrollment) {
      throw new AppError(404, "Student enrollment not found");
    }

    const [created] = await db
      .insert(studentCourseRegistrations)
      .values({
        enrollmentId: data.enrollmentId,
        subjectId: data.subjectId,
        status: "ADVISOR_PENDING",
        remarks: data.remarks ?? null,
      })
      .returning();

    return c.json({ success: true, data: created }, 201);
  }
}
