import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminTimetableModel } from "./timetable.model";
import type { TimetableInput, UpdateTimetableInput } from "./timetable.validator";

export class AdminTimetableController {
  static async list(c: Context<AppEnv>) {
    const classId = c.req.query("classId");
    const batchId = c.req.query("batchId");
    const semesterId = c.req.query("semesterId");
    const data = await AdminTimetableModel.list({ classId, batchId, semesterId });
    return c.json({ success: true, data });
  }

  static async getById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = await AdminTimetableModel.findById(id);
    if (!data) {
      return c.json({ success: false, error: "Timetable entry not found" }, 404);
    }
    return c.json({ success: true, data });
  }

  static async listSubjects(c: Context<AppEnv>) {
    const data = await AdminTimetableModel.listSubjects();
    return c.json({ success: true, data });
  }

  static async listTeachers(c: Context<AppEnv>) {
    const data = await AdminTimetableModel.listTeachers();
    return c.json({ success: true, data });
  }

  static async create(c: Context<AppEnv>) {
    const body = c.req.valid("json" as never) as TimetableInput;
    try {
      const created = await AdminTimetableModel.create(body);
      return c.json({ success: true, data: created }, 201);
    } catch (err: any) {
      return c.json({ success: false, error: err?.message || "Conflict detected" }, 409);
    }
  }

  static async update(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const body = c.req.valid("json" as never) as UpdateTimetableInput;
    try {
      const updated = await AdminTimetableModel.update(id, body);
      if (!updated) {
        return c.json({ success: false, error: "Timetable entry not found" }, 404);
      }
      return c.json({ success: true, data: updated });
    } catch (err: any) {
      return c.json({ success: false, error: err?.message || "Conflict detected" }, 409);
    }
  }

  static async delete(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await AdminTimetableModel.delete(id);
    if (!deleted) {
      return c.json({ success: false, error: "Timetable entry not found" }, 404);
    }
    return c.json({ success: true, message: "Timetable entry deleted" });
  }
}
