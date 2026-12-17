import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { SectionsModel } from "./sections.model";

export class SectionsController {
  static async getSections(c: Context<AppEnv>) {
    const user = c.get("user");
    return c.json({ success: true, data: await SectionsModel.list(user.id, user.role === "admin") });
  }
}
