import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import {
  AcademicYearModel,
  CourseModel,
  DepartmentModel,
  ProgramModel,
} from "./models/index";
import { BatchModel } from "./models/batch.model";
import { SemesterModel } from "./models/semester.model";

export class AdminDepartmentsController {
  // Departments
  static async listDepartments(c: Context<AppEnv>) {
    const departments = await DepartmentModel.findMany();
    return c.json({ success: true, data: departments });
  }

  static async getDepartmentById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const department = await DepartmentModel.findById(id);
    if (!department) throw new AppError(404, "Department not found");
    return c.json({ success: true, data: department });
  }

  static async createDepartment(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const department = await DepartmentModel.create(data);
    return c.json({ success: true, data: department }, 201);
  }

  static async updateDepartment(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const department = await DepartmentModel.update(id, data);
    if (!department) throw new AppError(404, "Department not found");
    return c.json({ success: true, data: department });
  }

  static async deleteDepartment(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await DepartmentModel.delete(id);
    if (!deleted) throw new AppError(404, "Department not found");
    return c.json({ success: true, message: "Department deleted successfully" });
  }

  // Programs
  static async listPrograms(c: Context<AppEnv>) {
    const programs = await ProgramModel.findMany();
    return c.json({ success: true, data: programs });
  }

  static async getProgramById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const program = await ProgramModel.findById(id);
    if (!program) throw new AppError(404, "Program not found");
    return c.json({ success: true, data: program });
  }

  static async createProgram(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const program = await ProgramModel.create(data);
    return c.json({ success: true, data: program }, 201);
  }

  static async updateProgram(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const program = await ProgramModel.update(id, data);
    if (!program) throw new AppError(404, "Program not found");
    return c.json({ success: true, data: program });
  }

  static async deleteProgram(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await ProgramModel.delete(id);
    if (!deleted) throw new AppError(404, "Program not found");
    return c.json({ success: true, message: "Program deleted successfully" });
  }

  // Courses
  static async listCourses(c: Context<AppEnv>) {
    const courses = await CourseModel.findMany();
    return c.json({ success: true, data: courses });
  }

  static async getCourseById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const course = await CourseModel.findById(id);
    if (!course) throw new AppError(404, "Course not found");
    return c.json({ success: true, data: course });
  }

  static async createCourse(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const course = await CourseModel.create(data);
    return c.json({ success: true, data: course }, 201);
  }

  static async updateCourse(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const course = await CourseModel.update(id, data);
    if (!course) throw new AppError(404, "Course not found");
    return c.json({ success: true, data: course });
  }

  static async deleteCourse(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await CourseModel.delete(id);
    if (!deleted) throw new AppError(404, "Course not found");
    return c.json({ success: true, message: "Course deleted successfully" });
  }

  // Academic Years
  static async listYears(c: Context<AppEnv>) {
    const years = await AcademicYearModel.findMany();
    return c.json({ success: true, data: years });
  }

  static async getYearById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const year = await AcademicYearModel.findById(id);
    if (!year) throw new AppError(404, "Academic year not found");
    return c.json({ success: true, data: year });
  }

  static async createYear(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const year = await AcademicYearModel.create(data);
    return c.json({ success: true, data: year }, 201);
  }

  static async updateYear(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const year = await AcademicYearModel.update(id, data);
    if (!year) throw new AppError(404, "Academic year not found");
    return c.json({ success: true, data: year });
  }

  static async deleteYear(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await AcademicYearModel.delete(id);
    if (!deleted) throw new AppError(404, "Academic year not found");
    return c.json({
      success: true,
      message: "Academic year deleted successfully",
    });
  }

  // Batches
  static async listBatches(c: Context<AppEnv>) {
    const programId = c.req.query("programId");
    const data = programId
      ? await BatchModel.findByProgramId(programId)
      : await BatchModel.findMany();
    return c.json({ success: true, data });
  }

  static async createBatch(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      name: string;
      programId: string;
      academicYearId: string;
    };
    const created = await BatchModel.create(data);
    const full = await BatchModel.findById(created.id);
    return c.json({ success: true, data: full || created }, 201);
  }

  static async getBatchById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const batch = await BatchModel.findById(id);
    if (!batch) {
      return c.json({ success: false, error: "Batch not found" }, 404);
    }
    return c.json({ success: true, data: batch });
  }

  static async updateBatch(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never) as Partial<{
      name: string;
      programId: string;
      academicYearId: string;
    }>;
    const updated = await BatchModel.update(id, data);
    if (!updated) {
      return c.json({ success: false, error: "Batch not found" }, 404);
    }
    const full = await BatchModel.findById(updated.id);
    return c.json({ success: true, data: full || updated });
  }

  static async deleteBatch(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await BatchModel.delete(id);
    if (!deleted) {
      return c.json({ success: false, error: "Batch not found" }, 404);
    }
    return c.json({ success: true, message: "Batch deleted successfully" });
  }

  // Semesters
  static async listSemesters(c: Context<AppEnv>) {
    const batchId = c.req.query("batchId");
    const data = await SemesterModel.findMany({ batchId });
    return c.json({ success: true, data });
  }

  static async createSemester(c: Context<AppEnv>) {
    const body = c.req.valid("json" as never) as {
      batchId: string;
      name: string;
      number: number;
    };
    const created = await SemesterModel.create(body);
    const full = await SemesterModel.findById(created.id);
    return c.json({ success: true, data: full || created }, 201);
  }

  static async updateSemester(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const body = c.req.valid("json" as never) as Partial<{
      batchId: string;
      name: string;
      number: number;
    }>;
    const updated = await SemesterModel.update(id, body);
    if (!updated) {
      return c.json({ success: false, error: "Semester not found" }, 404);
    }
    const full = await SemesterModel.findById(updated.id);
    return c.json({ success: true, data: full || updated });
  }

  static async deleteSemester(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const deleted = await SemesterModel.delete(id);
    if (!deleted) {
      return c.json({ success: false, error: "Semester not found" }, 404);
    }
    return c.json({ success: true, message: "Semester deleted successfully" });
  }
}
