import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { ProgramModel } from "./programs.model";

export class AdminProgramsController {
  static async list(c: Context<AppEnv>) {
    const programs = await ProgramModel.findMany();
    return c.json({ success: true, data: programs });
  }

  static async getById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const program = await ProgramModel.findById(id);
    if (!program) throw new AppError(404, "Program not found");
    return c.json({ success: true, data: program });
  }

  static async create(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const program = await ProgramModel.create(data);
    return c.json({ success: true, data: program }, 201);
  }

  static async update(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const program = await ProgramModel.update(id, data);
    if (!program) throw new AppError(404, "Program not found");
    return c.json({ success: true, data: program });
  }

  static async delete(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await ProgramModel.delete(id);
    if (!deleted) throw new AppError(404, "Program not found");
    return c.json({ success: true, message: "Program deleted successfully" });
  }
}
