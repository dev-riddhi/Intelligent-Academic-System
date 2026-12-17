import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AttendanceModel } from "./attendance.model";

export class AttendanceController {
  static async getAttendance(c: Context<AppEnv>) {
    const { batchId, semesterId, date, subjectId } = c.req.valid("query" as never) as {
      batchId?: string;
      semesterId?: string;
      date?: string;
      subjectId?: string;
    };

    const records = await AttendanceModel.findAttendance({ batchId, semesterId, date, subjectId });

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
}
