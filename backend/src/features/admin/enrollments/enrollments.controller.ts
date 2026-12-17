import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { EnrollmentModel } from "./enrollments.model";
import type { CreateEnrollment, EnrollmentFilters, UpdateEnrollment } from "./enrollments.validator";

export class EnrollmentController {
  static async list(c: Context<AppEnv>, filters: EnrollmentFilters) {
    return c.json({ success: true, data: await EnrollmentModel.list(filters) });
  }

  static async get(c: Context<AppEnv>, id: string) {
    const data = await EnrollmentModel.findById(id);
    if (!data) throw new AppError(404, "Enrollment not found");
    return c.json({ success: true, data });
  }

  static async create(c: Context<AppEnv>, input: CreateEnrollment) {
    return c.json({ success: true, data: await EnrollmentModel.create(input) }, 201);
  }

  static async update(c: Context<AppEnv>, id: string, changes: UpdateEnrollment) {
    return c.json({ success: true, data: await EnrollmentModel.update(id, changes) });
  }
}
