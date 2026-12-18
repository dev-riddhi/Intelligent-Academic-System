import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { CourseModel } from "./courses.model";

export class AdminCoursesController {
  static async list(c: Context<AppEnv>) {
    const courses = await CourseModel.findMany();
    return c.json({ success: true, data: courses });
  }

  static async options(c: Context<AppEnv>) {
    const data = await CourseModel.getOptions();
    return c.json({ success: true, data });
  }

  static async getById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const course = await CourseModel.findById(id);
    if (!course) throw new AppError(404, "Course not found");
    return c.json({ success: true, data: course });
  }

  static async create(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const course = await CourseModel.create(data);
    return c.json({ success: true, data: course }, 201);
  }

  static async update(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const course = await CourseModel.update(id, data);
    if (!course) throw new AppError(404, "Course not found");
    return c.json({ success: true, data: course });
  }

  static async delete(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await CourseModel.delete(id);
    if (!deleted) throw new AppError(404, "Course not found");
    return c.json({ success: true, message: "Course deleted successfully" });
  }
}
