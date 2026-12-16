import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { AcademicYearModel } from "./academic-year.model";

export class AdminAcademicYearsController {
  static async list(c: Context<AppEnv>) {
    const years = await AcademicYearModel.findMany();
    return c.json({ success: true, data: years });
  }

  static async getById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const year = await AcademicYearModel.findById(id);
    if (!year) throw new AppError(404, "Academic year not found");
    return c.json({ success: true, data: year });
  }

  static async create(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const year = await AcademicYearModel.create(data);
    return c.json({ success: true, data: year }, 201);
  }

  static async update(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const year = await AcademicYearModel.update(id, data);
    if (!year) throw new AppError(404, "Academic year not found");
    return c.json({ success: true, data: year });
  }

  static async delete(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await AcademicYearModel.delete(id);
    if (!deleted) throw new AppError(404, "Academic year not found");
    return c.json({ success: true, message: "Academic year deleted successfully" });
  }
}
