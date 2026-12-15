import { Context } from "hono";
import { AppEnv } from "../../middleware/auth.middleware";
import { AdminTimetableModel } from "./timetable.model";

export class AdminTimetableController {
  static async list(c: Context<AppEnv>) { return c.json({ success: true, data: await AdminTimetableModel.list() }); }
  static async listTeachers(c: Context<AppEnv>) { return c.json({ success: true, data: await AdminTimetableModel.listTeachers() }); }
  static async listSubjects(c: Context<AppEnv>) { return c.json({ success: true, data: await AdminTimetableModel.listSubjects() }); }
  static async create(c: Context<AppEnv>) { const data = c.req.valid("json" as never); return c.json({ success: true, data: await AdminTimetableModel.create(data) }, 201); }
  static async update(c: Context<AppEnv>) { const data = c.req.valid("json" as never); const row = await AdminTimetableModel.update(c.req.param("id")!, data); return row ? c.json({ success: true, data: row }) : c.json({ success: false, error: "Timetable entry not found" }, 404); }
  static async delete(c: Context<AppEnv>) { const row = await AdminTimetableModel.delete(c.req.param("id")!); return row ? c.json({ success: true, data: row }) : c.json({ success: false, error: "Timetable entry not found" }, 404); }
}
