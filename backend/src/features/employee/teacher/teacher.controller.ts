import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AttendanceModel } from "./attendance.model";
import { EmployeeModel } from "./employee.model";
import { FacultyAssignmentModel } from "./models/index";
import { TimetableModel } from "./timetable.model";
import { TeacherModel } from "./teacher.model";

export class TeacherController {
  static async getTimetable(c: Context<AppEnv>) {
    const employee = await EmployeeModel.findByUserId(c.get("user").id);
    const data = employee ? await TimetableModel.findByFacultyId(employee.id) : [];
    return c.json({ success: true, data });
  }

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
    const { batchId, semesterId, date, subjectId } = c.req.valid("query" as never) as {
      batchId?: string;
      semesterId?: string;
      date?: string;
      subjectId?: string;
    };

    const records = await TeacherModel.findAttendance({ batchId, semesterId, date, subjectId });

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
      const results = await TeacherModel.findGradebook(examId);
      return c.json({ success: true, data: results });
    }

    const results = await TeacherModel.findGradebook();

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

    const result = await TeacherModel.createGrade({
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
