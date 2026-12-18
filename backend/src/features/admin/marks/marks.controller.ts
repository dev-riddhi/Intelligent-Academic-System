import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminMarksModel } from "./marks.model";
import type { Mark } from "./marks.validator";

export class AdminMarksController {
  static async list(c: Context<AppEnv>, examId?: string) {
    return c.json({ success: true, data: await AdminMarksModel.list(examId) });
  }
  static async options(c: Context<AppEnv>) {
    return c.json({ success: true, data: await AdminMarksModel.options() });
  }
  static async save(c: Context<AppEnv>, data: Mark) {
    return c.json({ success: true, data: await AdminMarksModel.save(data) }, 201);
  }
  static async remove(c: Context<AppEnv>, id: string) {
    return c.json({ success: true, data: await AdminMarksModel.remove(id) });
  }
}
