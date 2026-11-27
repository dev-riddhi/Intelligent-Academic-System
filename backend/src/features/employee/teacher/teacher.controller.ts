import { Context } from "hono";
import { eq, desc, and } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import {
  AttendanceModel,
  ExamResultModel,
  EmployeeModel,
} from "../../../models/index";
import { FacultyAssignmentModel } from "./models/index";
import { db } from "../../../db/index";
import { attendance } from "../../../db/schema/index";

export class TeacherController {
  static async getSections(c: Context<AppEnv>) {
    const user = c.get("user");
    const employee = await EmployeeModel.findByUserId(user.id);
    const assignments = employee
      ? await FacultyAssignmentModel.findByEmployeeId(employee.id)
      : [];

    return c.json({
      success: true,
      data: assignments,
    });
  }

  static async getAttendance(c: Context<AppEnv>) {
    const { classId, date, subjectId } = c.req.valid("query" as never) as {
      classId?: string;
      date?: string;
      subjectId?: string;
    };

    const conditions = [];
    if (classId) conditions.push(eq(attendance.classId, classId));
    if (date) conditions.push(eq(attendance.date, date));
    if (subjectId) conditions.push(eq(attendance.subjectId, subjectId));

    const records = await db.query.attendance.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [desc(attendance.date)],
      limit: 50,
      with: {
        student: true,
        subject: true,
      },
    });

    return c.json({
      success: true,
      data: records,
    });
  }

  static async recordAttendance(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const record = await AttendanceModel.create(data);
    return c.json({ success: true, data: record }, 201);
  }

  static async getGradebook(c: Context<AppEnv>) {
    const examId = c.req.query("examId");

    if (examId) {
      const results = await ExamResultModel.findByExamId(examId);
      return c.json({ success: true, data: results });
    }

    const results = await db.query.examResults.findMany({
      with: {
        student: true,
        exam: true,
      },
      limit: 50,
    });

    return c.json({
      success: true,
      data: results,
    });
  }

  static async submitGrade(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      examId: string;
      studentId: string;
      marksObtained: number;
      grade?: string;
      remarks?: string;
      isAbsent?: boolean;
    };

    const result = await ExamResultModel.create({
      examId: data.examId,
      studentId: data.studentId,
      marksObtained: data.marksObtained.toString(),
      grade: data.grade,
      remarks: data.remarks,
      isAbsent: data.isAbsent ?? false,
    });

    return c.json({ success: true, data: result }, 201);
  }
}
