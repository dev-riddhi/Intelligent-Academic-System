import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminExamsModel } from "./exams.model";
import type { Exam } from "./exams.validator";

export class AdminExamsController {
  static async list(c: Context<AppEnv>) {
    return c.json({ success: true, data: await AdminExamsModel.list() });
  }
  static async options(c: Context<AppEnv>) {
    return c.json({ success: true, data: await AdminExamsModel.options() });
  }
  static async create(c: Context<AppEnv>, data: Exam) {
    return c.json({ success: true, data: await AdminExamsModel.createExam(data) }, 201);
  }
}
