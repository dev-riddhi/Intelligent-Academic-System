import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { UserModel } from "../../../models/user.model";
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
    const dbRole = role
      ? (role.toUpperCase() as "ADMIN" | "EMPLOYEE" | "STUDENT")
      : undefined;

    let items = await UserModel.findMany({
      role: dbRole,
      limit: q ? undefined : limit,
      offset: q ? undefined : offset,
    });

    let totalUsers: number;
    if (q) {
      const qLower = q.toLowerCase();
      items = items.filter(
        (u) =>
          u.firstName.toLowerCase().includes(qLower) ||
          u.lastName.toLowerCase().includes(qLower) ||
          u.email.toLowerCase().includes(qLower) ||
          u.userName.toLowerCase().includes(qLower) ||
          (u.employee?.employeeCode &&
            u.employee.employeeCode.toLowerCase().includes(qLower)) ||
          (u.employee?.designation &&
            u.employee.designation.toLowerCase().includes(qLower)) ||
          (u.student?.studentCode &&
            u.student.studentCode.toLowerCase().includes(qLower)) ||
          (u.student?.rollNumber &&
            u.student.rollNumber.toLowerCase().includes(qLower))
      );
      totalUsers = items.length;
      items = items.slice(offset, offset + limit);
    } else {
      totalUsers = await UserModel.countAll(dbRole ? { role: dbRole } : undefined);
    }

    const data = items.map((u) => {
      const roleStr = u.role.toLowerCase();
      let subRole = u.roleType ? u.roleType.toLowerCase() : "";
      if (!subRole) {
        if (roleStr === "admin") subRole = "Administrator";
        else if (roleStr === "student") subRole = "Scholar";
        else subRole = u.employee?.designation || "Staff";
      }

      const departmentName =
        u.employee?.department?.name ||
        (roleStr === "student" ? "Undergraduate Studies" : "Administration");

      return {
        id: u.id,
        userId: u.id,
        userName: u.userName,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        name: `${u.firstName} ${u.lastName}`.trim() || u.userName,
        role: roleStr,
        roleType: u.roleType,
        subRole,
        department: departmentName,
        employeeCode: u.employee?.employeeCode,
        studentCode: u.student?.studentCode,
        rollNumber: u.student?.rollNumber,
        designation: u.employee?.designation,
        isActive: u.isActive,
        isVerified: u.isVerified,
        createdAt: u.createdAt,
      };
    });

    return c.json({
      success: true,
      data,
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
}
