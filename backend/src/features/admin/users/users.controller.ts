import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { checkDelegation } from "../../../middleware/delegation";
import { UserModel, FacultyModel, StudentModel } from "./models";
import {
  CreateFacultyInput,
  UpdateFacultyInput,
} from "./faculty.validator";

export class AdminUsersController {
  static async options(c: Context<AppEnv>) {
    return c.json({ success: true, data: await UserModel.options() });
  }

  static async listUsers(c: Context<AppEnv>) {
    const { userType, q, page, limit } = c.req.valid("query" as never) as {
      userType?: "admin" | "employee" | "student";
      q?: string;
      page: number;
      limit: number;
    };

    const offset = (page - 1) * limit;
    const dbUserType = userType
      ? (userType.toUpperCase() as "ADMIN" | "EMPLOYEE" | "STUDENT")
      : undefined;

    let items = await UserModel.findMany({
      userType: dbUserType,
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
      totalUsers = await UserModel.countAll(
        dbUserType ? { userType: dbUserType } : undefined
      );
    }

    const data = items.map((u) => {
      const userTypeStr = (
        u.userType ||
        (u as any).role ||
        (u.student ? "STUDENT" : u.employee ? "EMPLOYEE" : "EMPLOYEE")
      ).toLowerCase();
      const assignedRoles =
        u.employee?.employeeRoles?.map((employeeRole) => employeeRole.role) || [];
      let subRole = assignedRoles.map((assignedRole) => assignedRole.name).join(", ");
      if (!subRole) {
        if (userTypeStr === "admin") subRole = "Administrator";
        else if (userTypeStr === "student") subRole = "Scholar";
        else subRole = u.employee?.designation || "Staff";
      }

      const departmentName =
        u.employee?.department?.name ||
        (userTypeStr === "student" ? "Undergraduate Studies" : "Administration");

      return {
        id: u.id,
        userId: u.id,
        userName: u.userName,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        name: `${u.firstName} ${u.lastName}`.trim() || u.userName,
        userType: userTypeStr,
        subRole,
        department: departmentName,
        employeeCode: u.employee?.employeeCode,
        studentCode: u.student?.studentCode,
        rollNumber: u.student?.rollNumber,
        designation: u.employee?.designation,
        isActive: u.isActive,
        isVerified: u.isVerified,
        assignedRoles,
        roleIds:
          u.employee?.employeeRoles?.map((employeeRole) => employeeRole.roleId) ||
          [],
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
    const data = c.req.valid("json" as never) as CreateFacultyInput;
    if (data.roleIds !== undefined) await checkDelegation(c.get("user"), { roleIds: data.roleIds });
    const created = await FacultyModel.createFaculty(data);
    return c.json({ success: true, data: created }, 201);
  }

  static async createStudent(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never);
    const created = await StudentModel.createStudent(data);
    return c.json({ success: true, data: created }, 201);
  }

  static async getEmployeeById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const employee = await FacultyModel.getFacultyById(id);
    return c.json({ success: true, data: employee });
  }

  static async updateEmployee(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never) as UpdateFacultyInput;
    if (data.roleIds !== undefined) await checkDelegation(c.get("user"), { roleIds: data.roleIds });
    const updated = await FacultyModel.updateFaculty(id, data);
    return c.json({ success: true, data: updated });
  }

  static async deleteEmployee(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    await FacultyModel.deleteFaculty(id);
    return c.json({
      success: true,
      message: "Employee user deleted successfully",
    });
  }

  static async getStudentById(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const student = await StudentModel.getStudentById(id);
    return c.json({ success: true, data: student });
  }

  static async updateStudent(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never);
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
