import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminClassModel } from "./classes.model";
import type { CreateClassInput, UpdateClassInput } from "./classes.validator";

export class AdminClassesController {
  static async list(c: Context<AppEnv>) {
    const batchId = c.req.query("batchId");
    const data = await AdminClassModel.list(batchId);
    return c.json({ success: true, data });
  }

  static async getById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = await AdminClassModel.findById(id);
    if (!data) {
      return c.json({ success: false, error: "Class not found" }, 404);
    }
    return c.json({ success: true, data });
  }

  static async create(c: Context<AppEnv>) {
    const body = c.req.valid("json" as never) as CreateClassInput;
    const created = await AdminClassModel.create(body);
    return c.json({ success: true, data: created }, 201);
  }

  static async update(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const body = c.req.valid("json" as never) as UpdateClassInput;
    const updated = await AdminClassModel.update(id, body);
    if (!updated) {
      return c.json({ success: false, error: "Class not found" }, 404);
    }
    return c.json({ success: true, data: updated });
  }

  static async delete(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await AdminClassModel.delete(id);
    if (!deleted) {
      return c.json({ success: false, error: "Class not found" }, 404);
    }
    return c.json({ success: true, message: "Class deleted" });
  }
}
