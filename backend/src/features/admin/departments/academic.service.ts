import { eq, desc, count } from "drizzle-orm";
import { db } from "../../../db/index";
import {
  departments,
  programs,
  courses,
  academicYears,
} from "../../../db/schema/index";
import { AppError } from "../../../middleware/error.middleware";

export class AcademicService {
  // Departments
  static async listDepartments() {
    return db.query.departments.findMany({
      orderBy: [desc(departments.createdAt)],
      with: {
        programs: true,
      },
    });
  }

  static async getDepartmentById(id: string) {
    const dept = await db.query.departments.findFirst({
      where: eq(departments.id, id),
      with: {
        programs: true,
        courses: true,
      },
    });
    if (!dept) throw new AppError(404, "Department not found");
    return dept;
  }

  static async createDepartment(data: {
    name: string;
    code: string;
    description?: string;
  }) {
    const [created] = await db.insert(departments).values(data).returning();
    return created;
  }

  static async updateDepartment(
    id: string,
    data: Partial<{ name: string; code: string; description?: string }>
  ) {
    const [updated] = await db
      .update(departments)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(departments.id, id))
      .returning();
    if (!updated) throw new AppError(404, "Department not found");
    return updated;
  }

  static async deleteDepartment(id: string) {
    const [deleted] = await db
      .delete(departments)
      .where(eq(departments.id, id))
      .returning({ id: departments.id });
    if (!deleted) throw new AppError(404, "Department not found");
    return deleted;
  }

  // Programs
  static async listPrograms() {
    return db.query.programs.findMany({
      orderBy: [desc(programs.createdAt)],
      with: {
        department: true,
      },
    });
  }

  static async getProgramById(id: string) {
    const program = await db.query.programs.findFirst({
      where: eq(programs.id, id),
      with: {
        department: true,
        courses: true,
      },
    });
    if (!program) throw new AppError(404, "Program not found");
    return program;
  }

  static async createProgram(data: {
    departmentId: string;
    name: string;
    code: string;
    durationYears: number;
    description?: string;
  }) {
    const [created] = await db.insert(programs).values(data).returning();
    return created;
  }

  static async updateProgram(
    id: string,
    data: Partial<{
      departmentId: string;
      name: string;
      code: string;
      durationYears: number;
      description?: string;
    }>
  ) {
    const [updated] = await db
      .update(programs)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(programs.id, id))
      .returning();
    if (!updated) throw new AppError(404, "Program not found");
    return updated;
  }

  static async deleteProgram(id: string) {
    const [deleted] = await db
      .delete(programs)
      .where(eq(programs.id, id))
      .returning({ id: programs.id });
    if (!deleted) throw new AppError(404, "Program not found");
    return deleted;
  }

  // Courses
  static async listCourses() {
    return db.query.courses.findMany({
      orderBy: [desc(courses.createdAt)],
      with: {
        department: true,
        program: true,
      },
    });
  }

  static async getCourseById(id: string) {
    const course = await db.query.courses.findFirst({
      where: eq(courses.id, id),
      with: {
        department: true,
        program: true,
      },
    });
    if (!course) throw new AppError(404, "Course not found");
    return course;
  }

  static async createCourse(data: {
    departmentId: string;
    programId: string;
    name: string;
    code: string;
    credits: number;
  }) {
    const [created] = await db.insert(courses).values(data).returning();
    return created;
  }

  static async updateCourse(
    id: string,
    data: Partial<{
      departmentId: string;
      programId: string;
      name: string;
      code: string;
      credits: number;
    }>
  ) {
    const [updated] = await db
      .update(courses)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(courses.id, id))
      .returning();
    if (!updated) throw new AppError(404, "Course not found");
    return updated;
  }

  static async deleteCourse(id: string) {
    const [deleted] = await db
      .delete(courses)
      .where(eq(courses.id, id))
      .returning({ id: courses.id });
    if (!deleted) throw new AppError(404, "Course not found");
    return deleted;
  }

  static async countCourses() {
    const [result] = await db.select({ total: count() }).from(courses);
    return result.total;
  }

  // Academic Years
  static async listAcademicYears() {
    return db.query.academicYears.findMany({
      orderBy: [desc(academicYears.startDate)],
    });
  }

  static async getAcademicYearById(id: string) {
    const year = await db.query.academicYears.findFirst({
      where: eq(academicYears.id, id),
    });
    if (!year) throw new AppError(404, "Academic year not found");
    return year;
  }

  static async createAcademicYear(data: {
    name: string;
    startDate: string;
    endDate: string;
    isCurrent?: boolean;
  }) {
    const [created] = await db.insert(academicYears).values(data).returning();
    return created;
  }

  static async updateAcademicYear(
    id: string,
    data: Partial<{
      name: string;
      startDate: string;
      endDate: string;
      isCurrent: boolean;
    }>
  ) {
    const [updated] = await db
      .update(academicYears)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(academicYears.id, id))
      .returning();
    if (!updated) throw new AppError(404, "Academic year not found");
    return updated;
  }

  static async deleteAcademicYear(id: string) {
    const [deleted] = await db
      .delete(academicYears)
      .where(eq(academicYears.id, id))
      .returning({ id: academicYears.id });
    if (!deleted) throw new AppError(404, "Academic year not found");
    return deleted;
  }
}
