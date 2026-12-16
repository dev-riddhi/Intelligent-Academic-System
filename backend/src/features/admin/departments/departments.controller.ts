import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { DepartmentModel } from "./models/index";

export class AdminDepartmentsController {
  static async list(c: Context<AppEnv>) {
    const departments = await DepartmentModel.findMany();
    return c.json({ success: true, data: departments });
  }

  static async getById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const department = await DepartmentModel.findById(id);
    if (!department) throw new AppError(404, "Department not found");
    return c.json({ success: true, data: department });
  }

  static async create(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const department = await DepartmentModel.create(data);
    return c.json({ success: true, data: department }, 201);
  }

  static async update(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const department = await DepartmentModel.update(id, data);
    if (!department) throw new AppError(404, "Department not found");
    return c.json({ success: true, data: department });
  }

  static async delete(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await DepartmentModel.delete(id);
    if (!deleted) throw new AppError(404, "Department not found");
    return c.json({ success: true, message: "Department deleted successfully" });
  }
}
