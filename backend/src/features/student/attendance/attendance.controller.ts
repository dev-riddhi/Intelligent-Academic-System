import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentModel } from "./student.model";
import { AttendanceModel } from "./attendance.model";

export class StudentAttendanceController {
  static async getAttendance(c: Context<AppEnv>) {
    const user = c.get("user");
    const student =
      (await StudentModel.findByUserId(user.id)) ||
      (await StudentModel.findById(user.id));

    const records = student
      ? await AttendanceModel.findByStudentId(student.id, 50)
      : [];

    const totalSessions = records.length;
    const presentSessions = records.filter(
      (r) => r.status === "PRESENT" || r.status === "LATE"
    ).length;

    const rate =
      totalSessions > 0
        ? `${((presentSessions / totalSessions) * 100).toFixed(1)}%`
        : "0.0%";

    const status =
      totalSessions === 0
        ? "NO_RECORDS"
        : presentSessions / totalSessions >= 0.75
        ? "GOOD_STANDING"
        : "ATTENDANCE_WARNING";

    return c.json({
      success: true,
      data: {
        summary: {
          totalSessions,
          presentSessions,
          attendanceRate: rate,
          status,
        },
        records,
      },
    });
  }
}
