import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentModel } from "./students.model";
import type {
  CreateStudentInput,
  QueryStudentInput,
  UpdateStudentInput,
} from "./students.validator";

export class AdminStudentsController {
  static async options(c: Context<AppEnv>) {
    return c.json({ success: true, data: await StudentModel.options() });
  }

  static async listStudents(c: Context<AppEnv>) {
    const query = c.req.valid("query" as never) as QueryStudentInput;
    const result = await StudentModel.listStudents(query);
    return c.json({
      success: true,
      data: result.items,
      pagination: result.pagination,
    });
  }

  static async getStudentById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const student = await StudentModel.getStudentById(id);
    return c.json({ success: true, data: student });
  }

  static async createStudent(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as CreateStudentInput;
    const created = await StudentModel.createStudent(data);
    return c.json({ success: true, data: created }, 201);
  }

  static async updateStudent(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never) as UpdateStudentInput;
    const updated = await StudentModel.updateStudent(id, data);
    return c.json({ success: true, data: updated });
  }

  static async deleteStudent(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    await StudentModel.deleteStudent(id);
    return c.json({
      success: true,
      message: "Student user deleted successfully",
    });
  }
}
