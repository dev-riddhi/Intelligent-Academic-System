import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { MarksModel } from "./marks.model";

export class MarksController {
  static async list(c: Context<AppEnv>) {
    return c.json({ success: true, data: await MarksModel.list(c.get("user").id) });
  }
}
