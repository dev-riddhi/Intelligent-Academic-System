import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { ExamsModel } from "./exams.model";
import type { Exam } from "./exams.validator";

export class ExamsController {
  static async list(c: Context<AppEnv>) {
    return c.json({ success: true, data: await ExamsModel.list() });
  }
  static async options(c: Context<AppEnv>) {
    return c.json({ success: true, data: await ExamsModel.options() });
  }
  static async create(c: Context<AppEnv>, data: Exam) {
    return c.json({ success: true, data: await ExamsModel.createExam(data) }, 201);
  }
}
