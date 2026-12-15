import { eq, desc, count, and, isNull } from "drizzle-orm";
import { db } from "../../../db/index";
import {
  departments,
  programs,
  courses,
  academicYears,
  classes,
  batches,
  curriculums,
  studentEnrollments,
  schools,
  rooms,
} from "../../../db/schema/index";
import { AppError } from "../../../middleware/error.middleware";

export class AcademicService {
  // Departments
  static async listDepartments() {
    return db.query.departments.findMany({
      orderBy: [desc(departments.createdAt)],
      with: {
        programs: {
          where: isNull(programs.deletedAt),
        },
      },
    });
  }

  static async getDepartmentById(id: string) {
    const dept = await db.query.departments.findFirst({
      where: eq(departments.id, id),
      with: {
        programs: {
          where: isNull(programs.deletedAt),
        },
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
    data: Partial<{
      name: string;
      code: string;
      description?: string;
    }>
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
      where: isNull(programs.deletedAt),
      orderBy: [desc(programs.createdAt)],
      with: {
        department: true,
      },
    });
  }

  static async getProgramById(id: string) {
    const program = await db.query.programs.findFirst({
      where: and(eq(programs.id, id), isNull(programs.deletedAt)),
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
    totalFee?: number;
    semesterFee?: number;
  }) {
    const { totalFee, semesterFee, ...rest } = data;
    const [created] = await db
      .insert(programs)
      .values({
        ...rest,
        ...(totalFee !== undefined ? { totalFee: totalFee.toFixed(2) } : {}),
        ...(semesterFee !== undefined
          ? { semesterFee: semesterFee.toFixed(2) }
          : {}),
      })
      .returning();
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
      totalFee?: number;
      semesterFee?: number;
    }>
  ) {
    const { totalFee, semesterFee, ...rest } = data;
    const [updated] = await db
      .update(programs)
      .set({
        ...rest,
        ...(totalFee !== undefined ? { totalFee: totalFee.toFixed(2) } : {}),
        ...(semesterFee !== undefined
          ? { semesterFee: semesterFee.toFixed(2) }
          : {}),
        updatedAt: new Date(),
      })
      .where(and(eq(programs.id, id), isNull(programs.deletedAt)))
      .returning();
    if (!updated) throw new AppError(404, "Program not found");
    return updated;
  }

  static async deleteProgram(id: string) {
    const existing = await db.query.programs.findFirst({
      where: and(eq(programs.id, id), isNull(programs.deletedAt)),
    });
    if (!existing) throw new AppError(404, "Program not found");

    const [courseRefs, classRefs, batchRefs, curriculumRefs, enrollmentRefs] =
      await Promise.all([
        db
          .select({ total: count() })
          .from(courses)
          .where(eq(courses.programId, id)),
        db
          .select({ total: count() })
          .from(classes)
          .where(eq(classes.programId, id)),
        db
          .select({ total: count() })
          .from(batches)
          .where(eq(batches.programId, id)),
        db
          .select({ total: count() })
          .from(curriculums)
          .where(eq(curriculums.programId, id)),
        db
          .select({ total: count() })
          .from(studentEnrollments)
          .where(eq(studentEnrollments.programId, id)),
      ]);

    const hasDependents =
      courseRefs[0].total > 0 ||
      classRefs[0].total > 0 ||
      batchRefs[0].total > 0 ||
      curriculumRefs[0].total > 0 ||
      enrollmentRefs[0].total > 0;

    if (!hasDependents) {
      const [deleted] = await db
        .delete(programs)
        .where(eq(programs.id, id))
        .returning({ id: programs.id });
      return deleted;
    }

    const [softDeleted] = await db
      .update(programs)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(programs.id, id), isNull(programs.deletedAt)))
      .returning({ id: programs.id });
    return softDeleted;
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

  // Schools
  static async listSchools() {
    return db.query.schools.findMany({
      orderBy: [desc(schools.createdAt)],
      with: { departments: true },
    });
  }

  static async getSchoolById(id: string) {
    const school = await db.query.schools.findFirst({
      where: eq(schools.id, id),
      with: { departments: true },
    });
    if (!school) throw new AppError(404, "School not found");
    return school;
  }

  static async createSchool(data: {
    name: string;
    code: string;
    description?: string;
  }) {
    const [created] = await db.insert(schools).values(data).returning();
    return created;
  }

  static async updateSchool(
    id: string,
    data: Partial<{ name: string; code: string; description?: string }>
  ) {
    const [updated] = await db
      .update(schools)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(schools.id, id))
      .returning();
    if (!updated) throw new AppError(404, "School not found");
    return updated;
  }

  static async deleteSchool(id: string) {
    const [deleted] = await db
      .delete(schools)
      .where(eq(schools.id, id))
      .returning({ id: schools.id });
    if (!deleted) throw new AppError(404, "School not found");
    return deleted;
  }

  // Rooms
  static async listRooms() {
    return db.query.rooms.findMany({
      orderBy: [desc(rooms.createdAt)],
    });
  }

  static async getRoomById(id: string) {
    const room = await db.query.rooms.findFirst({
      where: eq(rooms.id, id),
    });
    if (!room) throw new AppError(404, "Room not found");
    return room;
  }

  static async createRoom(data: {
    building: string;
    roomNumber: string;
    capacity: number;
    roomType?: "CLASSROOM" | "LAB" | "EXAM_HALL" | "AUDITORIUM";
    isAvailable?: boolean;
  }) {
    const [created] = await db.insert(rooms).values(data).returning();
    return created;
  }

  static async updateRoom(
    id: string,
    data: Partial<{
      building: string;
      roomNumber: string;
      capacity: number;
      roomType: "CLASSROOM" | "LAB" | "EXAM_HALL" | "AUDITORIUM";
      isAvailable: boolean;
    }>
  ) {
    const [updated] = await db
      .update(rooms)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(rooms.id, id))
      .returning();
    if (!updated) throw new AppError(404, "Room not found");
    return updated;
  }

  static async deleteRoom(id: string) {
    const [deleted] = await db
      .delete(rooms)
      .where(eq(rooms.id, id))
      .returning({ id: rooms.id });
    if (!deleted) throw new AppError(404, "Room not found");
    return deleted;
  }
}
