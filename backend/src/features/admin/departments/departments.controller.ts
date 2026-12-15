import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AcademicService } from "./academic.service";

export class AdminDepartmentsController {
  // Departments
  static async listDepartments(c: Context<AppEnv>) {
    const departments = await AcademicService.listDepartments();
    return c.json({ success: true, data: departments });
  }

  static async getDepartmentById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const department = await AcademicService.getDepartmentById(id);
    return c.json({ success: true, data: department });
  }

  static async createDepartment(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const department = await AcademicService.createDepartment(data);
    return c.json({ success: true, data: department }, 201);
  }

  static async updateDepartment(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const department = await AcademicService.updateDepartment(id, data);
    return c.json({ success: true, data: department });
  }

  static async deleteDepartment(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    await AcademicService.deleteDepartment(id);
    return c.json({ success: true, message: "Department deleted successfully" });
  }

  // Programs
  static async listPrograms(c: Context<AppEnv>) {
    const programs = await AcademicService.listPrograms();
    return c.json({ success: true, data: programs });
  }

  static async getProgramById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const program = await AcademicService.getProgramById(id);
    return c.json({ success: true, data: program });
  }

  static async createProgram(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const program = await AcademicService.createProgram(data);
    return c.json({ success: true, data: program }, 201);
  }

  static async updateProgram(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const program = await AcademicService.updateProgram(id, data);
    return c.json({ success: true, data: program });
  }

  static async deleteProgram(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    await AcademicService.deleteProgram(id);
    return c.json({ success: true, message: "Program deleted successfully" });
  }

  // Courses
  static async listCourses(c: Context<AppEnv>) {
    const courses = await AcademicService.listCourses();
    return c.json({ success: true, data: courses });
  }

  static async getCourseById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const course = await AcademicService.getCourseById(id);
    return c.json({ success: true, data: course });
  }

  static async createCourse(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const course = await AcademicService.createCourse(data);
    return c.json({ success: true, data: course }, 201);
  }

  static async updateCourse(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const course = await AcademicService.updateCourse(id, data);
    return c.json({ success: true, data: course });
  }

  static async deleteCourse(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    await AcademicService.deleteCourse(id);
    return c.json({ success: true, message: "Course deleted successfully" });
  }

  // Academic Years
  static async listYears(c: Context<AppEnv>) {
    const years = await AcademicService.listAcademicYears();
    return c.json({ success: true, data: years });
  }

  static async getYearById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const year = await AcademicService.getAcademicYearById(id);
    return c.json({ success: true, data: year });
  }

  static async createYear(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const year = await AcademicService.createAcademicYear(data);
    return c.json({ success: true, data: year }, 201);
  }

  static async updateYear(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const year = await AcademicService.updateAcademicYear(id, data);
    return c.json({ success: true, data: year });
  }

  static async deleteYear(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    await AcademicService.deleteAcademicYear(id);
    return c.json({
      success: true,
      message: "Academic year deleted successfully",
    });
  }

  // Schools
  static async listSchools(c: Context<AppEnv>) {
    const data = await AcademicService.listSchools();
    return c.json({ success: true, data });
  }

  static async getSchoolById(c: Context<AppEnv>) {
    const data = await AcademicService.getSchoolById(c.req.param("id")!);
    return c.json({ success: true, data });
  }

  static async createSchool(c: Context<AppEnv>) {
    const data = await AcademicService.createSchool(c.req.valid("json" as never));
    return c.json({ success: true, data }, 201);
  }

  static async updateSchool(c: Context<AppEnv>) {
    const data = await AcademicService.updateSchool(
      c.req.param("id")!,
      c.req.valid("json" as never)
    );
    return c.json({ success: true, data });
  }

  static async deleteSchool(c: Context<AppEnv>) {
    await AcademicService.deleteSchool(c.req.param("id")!);
    return c.json({ success: true, message: "School deleted successfully" });
  }

  // Rooms
  static async listRooms(c: Context<AppEnv>) {
    const data = await AcademicService.listRooms();
    return c.json({ success: true, data });
  }

  static async getRoomById(c: Context<AppEnv>) {
    const data = await AcademicService.getRoomById(c.req.param("id")!);
    return c.json({ success: true, data });
  }

  static async createRoom(c: Context<AppEnv>) {
    const data = await AcademicService.createRoom(c.req.valid("json" as never));
    return c.json({ success: true, data }, 201);
  }

  static async updateRoom(c: Context<AppEnv>) {
    const data = await AcademicService.updateRoom(
      c.req.param("id")!,
      c.req.valid("json" as never)
    );
    return c.json({ success: true, data });
  }

  static async deleteRoom(c: Context<AppEnv>) {
    await AcademicService.deleteRoom(c.req.param("id")!);
    return c.json({ success: true, message: "Room deleted successfully" });
  }
}
