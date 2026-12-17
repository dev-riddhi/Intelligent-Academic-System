import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { MarksModel } from "./marks.model";
import type { Exam, Mark } from "./marks.validator";

export class MarksController {
  static async list(c: Context<AppEnv>, examId?: string) {
    return c.json({ success: true, data: await MarksModel.list(examId) });
  }
  static async options(c: Context<AppEnv>) {
    return c.json({ success: true, data: await MarksModel.options() });
  }
  static async exam(c: Context<AppEnv>, data: Exam) {
    return c.json({ success: true, data: await MarksModel.createExam(data) }, 201);
  }
  static async save(c: Context<AppEnv>, data: Mark) {
    return c.json({ success: true, data: await MarksModel.save(data) }, 201);
  }
  static async remove(c: Context<AppEnv>, id: string) {
    return c.json({ success: true, data: await MarksModel.remove(id) });
  }
}
