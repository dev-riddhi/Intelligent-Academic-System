import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminBackupsModel } from "./backups.model";

export class AdminBackupsController {
  static list(c: Context<AppEnv>) {
    const { limit, offset } = c.req.valid("query" as never) as {
      limit?: number;
      offset?: number;
    };
    return c.json({
      success: true,
      data: AdminBackupsModel.findMany({ limit, offset }),
    });
  }

  static async create(c: Context<AppEnv>) {
    const backup = await AdminBackupsModel.create();
    return c.json({ success: true, data: backup }, 201);
  }
}
