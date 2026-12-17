import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminAttendanceModel } from "./attendance.model";
import type {
  MarkEmployeeAttendanceInput,
  MarkStudentAttendanceInput,
} from "./attendance.validator";

export class AdminAttendanceController {
  static async options(c: Context<AppEnv>) {
    return c.json({ success: true, data: await AdminAttendanceModel.options() });
  }

  static async listStudents(c: Context<AppEnv>) {
    const data = await AdminAttendanceModel.listStudents();
    return c.json({ success: true, data });
  }

  static async listEmployees(c: Context<AppEnv>) {
    const data = await AdminAttendanceModel.listEmployees();
    return c.json({ success: true, data });
  }

  static async listStudentAttendance(c: Context<AppEnv>) {
    const data = await AdminAttendanceModel.listStudentAttendance({
      batchId: c.req.query("batchId"),
      semesterId: c.req.query("semesterId"),
      subjectId: c.req.query("subjectId"),
      date: c.req.query("date"),
    });
    return c.json({ success: true, data });
  }

  static async markStudentAttendance(c: Context<AppEnv>) {
    const body = c.req.valid("json" as never) as MarkStudentAttendanceInput;
    const data = await AdminAttendanceModel.markStudentAttendance(body);
    return c.json({ success: true, data }, 201);
  }

  static async listEmployeeAttendance(c: Context<AppEnv>) {
    const date = c.req.query("date");
    const data = await AdminAttendanceModel.listEmployeeAttendance(date);
    return c.json({ success: true, data });
  }

  static async markEmployeeAttendance(c: Context<AppEnv>) {
    const body = c.req.valid("json" as never) as MarkEmployeeAttendanceInput;
    const data = await AdminAttendanceModel.markEmployeeAttendance(body);
    return c.json({ success: true, data }, 201);
  }
}
