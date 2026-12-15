import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../../db/index";
import { employeeRoles } from "../../db/schema/index";
import { env } from "../../config/env";
import {
  AuthUserPayload,
  UserRole,
  EmployeeType,
  RoleScopeAssignment,
  RoleAssignmentEntry,
  RbacRole,
} from "../../middleware/auth.middleware";
import { AppError } from "../../middleware/error.middleware";
import { EmployeeModel, StudentModel } from "../../models/index";
import { UserRefreshTokenModel } from "./user-refresh-token.model";
import { LoginInput } from "./auth.validator";

function parseExpiryToMs(expiry: string): number {
  const match = expiry.trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    const numeric = Number(expiry);
    return Number.isFinite(numeric) ? numeric * 1000 : 15 * 60 * 1000;
  }
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  switch (unit) {
    case "s":
      return value * 1000;
    case "m":
      return value * 60 * 1000;
    case "h":
      return value * 60 * 60 * 1000;
    case "d":
      return value * 24 * 60 * 60 * 1000;
    default:
      return 15 * 60 * 1000;
  }
}

function mapDynamicRoleToRbacRole(roleName: string): RbacRole {
  const lower = roleName.toLowerCase();
  if (lower.includes("super admin")) return "SUPER_ADMIN";
  if (lower.includes("registrar")) return "REGISTRAR";
  if (lower.includes("exam controller") || lower === "coe")
    return "EXAM_CONTROLLER";
  if (lower.includes("account")) return "ACCOUNTS";
  if (lower.includes("dean")) return "DEAN";
  if (lower.includes("head") || lower.includes("hod")) return "HOD";
  if (lower.includes("coordinator")) return "COORDINATOR";
  return "FACULTY";
}

function mapDynamicRoleToEmployeeType(roleName: string): EmployeeType {
  const lower = roleName.toLowerCase();
  if (lower.includes("registrar")) return "registrar";
  if (lower.includes("exam controller") || lower === "coe") return "coe";
  if (lower.includes("account")) return "accounts";
  if (lower.includes("dean")) return "dean";
  if (lower.includes("head") || lower.includes("hod")) return "hod";
  if (lower.includes("coordinator")) return "program_coordinator";
  if (lower.includes("librarian")) return "librarian";
  if (lower.includes("it")) return "it";
  if (lower.includes("external")) return "external_examiner";
  if (lower.includes("ta_") || lower.includes("ta ")) return "ta_lab_instructor";
  if (lower.includes("faculty") || lower.includes("teacher")) return "teacher";
  return "staff";
}

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  static async verifyPassword(
    password: string,
    hash: string
  ): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static async loadUserRbacContext(userId: string): Promise<{
    permissions: string[];
    scopes: RoleScopeAssignment[];
    roleAssignments: RoleAssignmentEntry[];
    roles: RbacRole[];
    isSuperAdmin: boolean;
    employeeType?: EmployeeType;
  }> {
    const assignments = await db.query.employeeRoles.findMany({
      where: eq(employeeRoles.employeeId, userId),
      with: {
        role: {
          with: {
            rolePermissions: {
              with: {
                permission: true,
              },
            },
          },
        },
      },
    });

    const permissionSet = new Set<string>();
    const scopes: RoleScopeAssignment[] = [];
    const mappedAssignments: RoleAssignmentEntry[] = [];
    let isSuperAdmin = false;
    let derivedEmployeeType: EmployeeType | undefined;

    for (const a of assignments) {
      if (!a.role) continue;
      if (a.role.name.toLowerCase().includes("super admin")) {
        isSuperAdmin = true;
      }
      if (!derivedEmployeeType) {
        derivedEmployeeType = mapDynamicRoleToEmployeeType(a.role.name);
      }

      const mappedRole = mapDynamicRoleToRbacRole(a.role.name);
      mappedAssignments.push({
        id: a.id,
        role: mappedRole,
        facultyId: null,
        departmentId: a.departmentId,
        programId: null,
      });

      scopes.push({
        roleName: a.role.name,
        departmentId: a.departmentId,
      });

      for (const rp of a.role.rolePermissions ?? []) {
        if (rp.permission?.key) {
          permissionSet.add(rp.permission.key);
        }
      }
    }

    const distinctRoles = Array.from(
      new Set(mappedAssignments.map((r) => r.role))
    );

    return {
      permissions: Array.from(permissionSet),
      scopes,
      roleAssignments: mappedAssignments,
      roles: distinctRoles,
      isSuperAdmin,
      employeeType: derivedEmployeeType,
    };
  }

  static generateTokens(payload: AuthUserPayload) {
    const accessToken = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRY as any,
    });

    const refreshToken = jwt.sign(
      { id: payload.id, role: payload.role, type: "refresh" },
      env.JWT_REFRESH_SECRET,
      {
        expiresIn: env.JWT_REFRESH_EXPIRY as any,
      }
    );

    return { accessToken, refreshToken };
  }

  static async login(
    input: LoginInput,
    meta?: { ipAddress?: string; userAgent?: string }
  ) {
    const normalizedEmail = input.email.trim().toLowerCase();

    const emp =
      input.role !== "student"
        ? await EmployeeModel.findByEmail(normalizedEmail)
        : undefined;
    const stu =
      !emp && input.role !== "admin" && input.role !== "employee"
        ? await StudentModel.findByEmail(normalizedEmail)
        : undefined;

    if (!emp && !stu) {
      throw new AppError(401, "Invalid email or password");
    }

    const account = emp ?? stu!;
    if (!account.isActive) {
      throw new AppError(403, "Account is inactive");
    }

    const isMatch = await this.verifyPassword(
      input.password,
      account.passwordHash
    );
    if (!isMatch) {
      throw new AppError(401, "Invalid email or password");
    }

    let payload: AuthUserPayload;
    let subjectType: "employee" | "student";

    if (emp) {
      subjectType = "employee";
      const rbac = await this.loadUserRbacContext(emp.id);
      const role: UserRole = rbac.isSuperAdmin ? "admin" : "employee";
      const fallbackEmpType = mapDynamicRoleToEmployeeType(emp.designation);

      payload = {
        id: emp.id,
        name: emp.name,
        email: emp.email,
        userName: emp.email.split("@")[0],
        role,
        employeeType:
          role === "employee"
            ? (rbac.employeeType ??
              (fallbackEmpType !== "staff"
                ? fallbackEmpType
                : emp.isFaculty
                  ? "teacher"
                  : "staff"))
            : undefined,
        isFaculty: emp.isFaculty,
        departmentId: emp.departmentId ?? undefined,
        permissions: rbac.permissions,
        scopes: rbac.scopes,
        roleAssignments: rbac.roleAssignments,
        roles: rbac.roles,
      };
    } else {
      subjectType = "student";
      payload = {
        id: stu!.id,
        name: stu!.name,
        email: stu!.email,
        userName: stu!.email.split("@")[0],
        role: "student",
        permissions: [],
        scopes: [],
        roles: ["STUDENT"],
        roleAssignments: [
          {
            role: "STUDENT",
            facultyId: null,
            departmentId: null,
            programId: stu!.programId,
          },
        ],
      };
    }

    const tokens = this.generateTokens(payload);
    const now = Date.now();
    const accessExpiresAt = new Date(
      now + parseExpiryToMs(env.JWT_ACCESS_EXPIRY)
    );
    const expiresAt = new Date(now + parseExpiryToMs(env.JWT_REFRESH_EXPIRY));

    await UserRefreshTokenModel.create({
      subjectType,
      userId: account.id,
      refreshToken: tokens.refreshToken,
      accessToken: tokens.accessToken,
      accessExpiresAt,
      expiresAt,
      ipAddress: meta?.ipAddress ?? null,
      userAgent: meta?.userAgent ?? null,
    });

    return {
      user: payload,
      tokens,
    };
  }

  static async refreshAccessToken(token: string) {
    const storedToken = await UserRefreshTokenModel.findByRefreshToken(token);
    if (
      !storedToken ||
      new Date() > storedToken.expiresAt ||
      !storedToken.user.isActive
    ) {
      throw new AppError(401, "Invalid or expired refresh token");
    }

    let payload: AuthUserPayload;
    if (storedToken.subjectType === "employee") {
      const emp = await EmployeeModel.findById(storedToken.userId);
      if (!emp || !emp.isActive) {
        throw new AppError(401, "Invalid or expired refresh token");
      }
      const rbac = await this.loadUserRbacContext(emp.id);
      const role: UserRole = rbac.isSuperAdmin ? "admin" : "employee";
      payload = {
        id: emp.id,
        name: emp.name,
        email: emp.email,
        userName: emp.email.split("@")[0],
        role,
        employeeType:
          role === "employee"
            ? (rbac.employeeType ?? (emp.isFaculty ? "teacher" : "staff"))
            : undefined,
        isFaculty: emp.isFaculty,
        departmentId: emp.departmentId ?? undefined,
        permissions: rbac.permissions,
        scopes: rbac.scopes,
        roleAssignments: rbac.roleAssignments,
        roles: rbac.roles,
      };
    } else {
      const stu = await StudentModel.findById(storedToken.userId);
      if (!stu || !stu.isActive) {
        throw new AppError(401, "Invalid or expired refresh token");
      }
      payload = {
        id: stu.id,
        name: stu.name,
        email: stu.email,
        userName: stu.email.split("@")[0],
        role: "student",
        permissions: [],
        scopes: [],
        roles: ["STUDENT"],
        roleAssignments: [
          {
            role: "STUDENT",
            facultyId: null,
            departmentId: null,
            programId: stu.programId,
          },
        ],
      };
    }

    const accessToken = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRY as any,
    });
    const accessExpiresAt = new Date(
      Date.now() + parseExpiryToMs(env.JWT_ACCESS_EXPIRY)
    );

    await UserRefreshTokenModel.updateAccessToken(
      storedToken.id,
      accessToken,
      accessExpiresAt
    );

    return {
      accessToken,
      refreshToken: token,
    };
  }

  static async revokeRefreshToken(token: string) {
    await UserRefreshTokenModel.revoke(token);
    return true;
  }
}
