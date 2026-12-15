import { Context } from "hono";
import { eq } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { db } from "../../../db/index";
import { employeeRoles } from "../../../db/schema/index";
import { EmployeeModel, StudentModel } from "../../../models/index";
import { FacultyService } from "./faculty.service";
import { StudentService } from "./student.service";

export class AdminUsersController {
  static async listUsers(c: Context<AppEnv>) {
    const { role, q, page, limit } = c.req.valid("query" as never) as {
      role?: "admin" | "employee" | "student";
      q?: string;
      page: number;
      limit: number;
    };

    const offset = (page - 1) * limit;

    const [emps, stus] = await Promise.all([
      role === "student" ? Promise.resolve([]) : EmployeeModel.findMany(),
      role === "employee" || role === "admin"
        ? Promise.resolve([])
        : StudentModel.findMany(),
    ]);

    let combined = [
      ...emps.map((e) => ({
        id: e.id,
        userId: e.id,
        userName: e.email.split("@")[0],
        email: e.email,
        name: e.name,
        role: "employee" as const,
        subRole: e.designation || "Staff",
        department: e.department?.name || "Administration",
        employeeCode: e.employeeCode,
        studentCode: undefined as string | undefined,
        rollNumber: undefined as string | undefined,
        designation: e.designation,
        isActive: e.isActive,
        createdAt: e.createdAt,
      })),
      ...stus.map((s) => ({
        id: s.id,
        userId: s.id,
        userName: s.email.split("@")[0],
        email: s.email,
        name: s.name,
        role: "student" as const,
        subRole: "Scholar",
        department: s.program?.name || "Undergraduate Studies",
        employeeCode: undefined as string | undefined,
        studentCode: s.studentCode,
        rollNumber: s.rollNumber,
        designation: undefined as string | undefined,
        isActive: s.isActive,
        createdAt: s.createdAt,
      })),
    ];

    if (q) {
      const qLower = q.toLowerCase();
      combined = combined.filter(
        (u) =>
          u.name.toLowerCase().includes(qLower) ||
          u.email.toLowerCase().includes(qLower) ||
          (u.employeeCode && u.employeeCode.toLowerCase().includes(qLower)) ||
          (u.designation && u.designation.toLowerCase().includes(qLower)) ||
          (u.studentCode && u.studentCode.toLowerCase().includes(qLower)) ||
          (u.rollNumber && u.rollNumber.toLowerCase().includes(qLower))
      );
    }

    const totalUsers = combined.length;
    const paged = combined.slice(offset, offset + limit);

    return c.json({
      success: true,
      data: paged,
      pagination: {
        page,
        limit,
        total: totalUsers,
        totalPages: Math.max(1, Math.ceil(totalUsers / limit)),
      },
    });
  }

  static async createEmployee(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const created = await FacultyService.createFaculty(data);
    return c.json({ success: true, data: created }, 201);
  }

  static async createStudent(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const created = await StudentService.createStudent(data);
    return c.json({ success: true, data: created }, 201);
  }

  static async getEmployeeById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const employee = await FacultyService.getFacultyById(id);
    return c.json({ success: true, data: employee });
  }

  static async updateEmployee(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const updated = await FacultyService.updateFaculty(id, data);
    return c.json({ success: true, data: updated });
  }

  static async deleteEmployee(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    await FacultyService.deleteFaculty(id);
    return c.json({
      success: true,
      message: "Employee user deleted successfully",
    });
  }

  static async getStudentById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const student = await StudentService.getStudentById(id);
    return c.json({ success: true, data: student });
  }

  static async updateStudent(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
    const updated = await StudentService.updateStudent(id, data);
    return c.json({ success: true, data: updated });
  }

  static async deleteStudent(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    await StudentService.deleteStudent(id);
    return c.json({
      success: true,
      message: "Student user deleted successfully",
    });
  }

  static async listRoles(c: Context<AppEnv>) {
    const allRoles = await db.query.roles.findMany({
      with: {
        rolePermissions: {
          with: {
            permission: true,
          },
        },
      },
    });
    return c.json({ success: true, data: allRoles });
  }

  static async assignUserRole(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      userId: string;
      roleId: string;
      departmentId?: string;
    };

    const [created] = await db
      .insert(employeeRoles)
      .values({
        employeeId: data.userId,
        roleId: data.roleId,
        departmentId: data.departmentId ?? null,
      })
      .returning();

    return c.json({ success: true, data: created }, 201);
  }

  static async revokeUserRole(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const [deleted] = await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.id, id))
      .returning();

    if (!deleted) {
      throw new AppError(404, "Employee role assignment not found");
    }

    return c.json({ success: true, data: deleted });
  }
}
