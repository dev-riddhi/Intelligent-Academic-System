import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { TimetableModel } from "./timetable.model";

export class TimetableController {
  static async getTimetable(c: Context<AppEnv>) {
    const user = c.get("user");
    return c.json({ success: true, data: await TimetableModel.list(user.id, user.role === "admin") });
  }
}
