import { Context } from "hono";
import { and, desc, eq, isNull } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { db } from "../../../db/index";
import {
  examAdmitCards,
  examResults,
  examSchedules,
} from "../../../db/schema/index";
import { StudentModel } from "../../../models/index";

export class StudentExamsController {
  static async getPublishedSchedules(c: Context<AppEnv>) {
    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const activeEnrollment =
      student.enrollments?.find((e) => e.status === "ACTIVE") ||
      student.enrollments?.[0] ||
      null;

    const schedules = activeEnrollment?.classId
      ? await db.query.examSchedules.findMany({
          where: and(
            eq(examSchedules.classId, activeEnrollment.classId),
            eq(examSchedules.status, "PUBLISHED")
          ),
          orderBy: [desc(examSchedules.examDate)],
          with: { exam: { with: { subject: true } }, room: true },
        })
      : [];

    return c.json({ success: true, data: schedules });
  }

  static async getAdmitCards(c: Context<AppEnv>) {
    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const cards = await db.query.examAdmitCards.findMany({
      where: and(
        eq(examAdmitCards.studentId, student.id),
        eq(examAdmitCards.isIssued, true)
      ),
      orderBy: [desc(examAdmitCards.issuedAt)],
      with: { academicYear: true, semester: true },
    });

    return c.json({ success: true, data: cards });
  }

  static async getPublishedResults(c: Context<AppEnv>) {
    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const results = await db.query.examResults.findMany({
      where: and(
        eq(examResults.studentId, student.id),
        isNull(examResults.deletedAt)
      ),
      with: {
        exam: {
          with: { subject: true },
        },
      },
    });

    const published = results.filter((r) => r.exam?.status === "PUBLISHED");

    return c.json({ success: true, data: published });
  }
}
