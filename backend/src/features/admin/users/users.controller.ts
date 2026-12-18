import type { CreateAdminInput } from "./users.validator";
import { defaultPasswords } from "../../../config/account-defaults";
import { AppError } from "../../../middleware/error.middleware";
import { AuthService } from "../../auth/auth.service";
import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { UserModel } from "./models";

export class AdminUsersController {
  static async createAdmin(c: Context<AppEnv>, input: CreateAdminInput) {
    const { password, ...profile } = input;
    const passwordHash = await AuthService.hashPassword(password);
    const created = await UserModel.createAdmin({ ...profile, passwordHash });
    if (!created) throw new AppError(409, "That username or email is already in use.");
    return c.json({ success: true, data: created }, 201);
  }

  static async resetPassword(c: Context<AppEnv>, id: string) {
    const target = await UserModel.passwordTarget(id);
    if (!target) throw new AppError(404, "User not found");
    const type = target.userType;
    if (type !== "STUDENT" && type !== "EMPLOYEE") {
      throw new AppError(403, "Only student and staff passwords can be reset.");
    }
    const hash = await AuthService.hashPassword(defaultPasswords[type]);
    if (!await UserModel.resetPassword(id, type, hash)) {
      throw new AppError(409, "The account changed. Refresh the directory and try again.");
    }
    return c.json({ success: true, message: "Password reset and sessions revoked" });
  }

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
}
