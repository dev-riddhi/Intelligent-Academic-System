import { eq, inArray } from "drizzle-orm";
import { db } from "../../../db/index";
import {
  roles,
  permissions,
  rolePermissions,
  userRoles,
  employees,
  employeeRoles,
} from "../../../db/schema/index";
import { AppError } from "../../../middleware/error.middleware";
type CreateRoleInput = { name: string; description?: string; permissionIds: string[] };
type UpdateRoleInput = { name?: string; description?: string; permissionIds?: string[] };

const DEFAULT_PERMISSIONS = [
  { name: "users:read", description: "View users and directory", module: "Users" },
  { name: "users:write", description: "Create and edit users", module: "Users" },
  { name: "users:delete", description: "Delete users", module: "Users" },
  { name: "roles:read", description: "View roles and permissions", module: "Roles" },
  { name: "roles:write", description: "Create, edit, and assign roles", module: "Roles" },
  { name: "academics:read", description: "View departments, programs, and courses", module: "Academics" },
  { name: "academics:write", description: "Manage departments, programs, and courses", module: "Academics" },
  { name: "attendance:read", description: "View attendance records", module: "Teacher" },
  { name: "attendance:write", description: "Mark and update attendance", module: "Teacher" },
  { name: "grades:read", description: "View exam results and gradebooks", module: "Teacher" },
  { name: "grades:write", description: "Enter and publish grades", module: "Teacher" },
  { name: "finance:read", description: "View fee payments and ledgers", module: "Accounts" },
  { name: "finance:write", description: "Manage fees, payroll, and ledgers", module: "Accounts" },
  { name: "it:read", description: "View IT infrastructure and tickets", module: "IT" },
  { name: "it:write", description: "Manage IT systems, security, and tickets", module: "IT" },
];

export class RolesModel {
  static async ensureDefaultPermissions() {
    const existing = await db.select().from(permissions);
    if (existing.length > 0) return existing;

    return await db
      .insert(permissions)
      .values(DEFAULT_PERMISSIONS)
      .onConflictDoNothing()
      .returning();
  }

  static async listPermissions() {
    await this.ensureDefaultPermissions();
    return await db.select().from(permissions);
  }

  static async listRoles() {
    await this.ensureDefaultPermissions();
    const allRoles = await db.query.roles.findMany({
      with: {
        rolePermissions: {
          with: {
            permission: true,
          },
        },
      },
      orderBy: (r, { asc }) => [asc(r.name)],
    });

    return allRoles.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      isSystem: r.isSystem,
      createdAt: r.createdAt,
      permissions: r.rolePermissions.map((rp) => rp.permission),
    }));
  }

  static async createRole(input: CreateRoleInput) {
    const [created] = await db
      .insert(roles)
      .values({
        name: input.name.trim(),
        description: input.description?.trim() || null,
        isSystem: false,
      })
      .returning();

    if (input.permissionIds.length > 0) {
      await db.insert(rolePermissions).values(
        input.permissionIds.map((permissionId) => ({
          roleId: created.id,
          permissionId,
        }))
      );
    }

    const full = await db.query.roles.findFirst({
      where: eq(roles.id, created.id),
      with: {
        rolePermissions: {
          with: {
            permission: true,
          },
        },
      },
    });

    return {
      id: created.id,
      name: created.name,
      description: created.description,
      isSystem: created.isSystem,
      createdAt: created.createdAt,
      permissions: full?.rolePermissions.map((rp) => rp.permission) || [],
    };
  }

  static async updateRole(id: string, input: UpdateRoleInput) {
    const existing = await db.query.roles.findFirst({
      where: eq(roles.id, id),
    });
    if (!existing) return null;

    if (input.name !== undefined || input.description !== undefined) {
      await db
        .update(roles)
        .set({
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          ...(input.description !== undefined
            ? { description: input.description.trim() || null }
            : {}),
        })
        .where(eq(roles.id, id));
    }

    if (input.permissionIds !== undefined) {
      await db.delete(rolePermissions).where(eq(rolePermissions.roleId, id));
      if (input.permissionIds.length > 0) {
        await db.insert(rolePermissions).values(
          input.permissionIds.map((permissionId) => ({
            roleId: id,
            permissionId,
          }))
        );
      }
    }

    const full = await db.query.roles.findFirst({
      where: eq(roles.id, id),
      with: {
        rolePermissions: {
          with: {
            permission: true,
          },
        },
      },
    });

    return {
      id: full!.id,
      name: full!.name,
      description: full!.description,
      isSystem: full!.isSystem,
      createdAt: full!.createdAt,
      permissions: full!.rolePermissions.map((rp) => rp.permission),
    };
  }

  static async deleteRole(id: string) {
    const existing = await db.query.roles.findFirst({
      where: eq(roles.id, id),
    });
    if (!existing) return { deleted: false, reason: "not_found" as const };
    if (existing.isSystem) {
      return { deleted: false, reason: "system_role" as const };
    }

    await db.delete(roles).where(eq(roles.id, id));
    return { deleted: true as const };
  }

  static async assignRolesToUser(userId: string, roleIds: string[]) {
    const uniqueRoleIds = [...new Set(roleIds)];
    if (uniqueRoleIds.length !== roleIds.length) {
      throw new AppError(400, "Duplicate role IDs are not allowed");
    }

    const validRoles = uniqueRoleIds.length
      ? await db
      .select({ id: roles.id })
      .from(roles)
      .where(inArray(roles.id, uniqueRoleIds))
      : [];

    if (validRoles.length !== uniqueRoleIds.length) {
      throw new AppError(400, "One or more roles do not exist");
    }

    const employee = await db.query.employees.findFirst({
      where: eq(employees.userId, userId),
    });

    if (employee) {
      return db.transaction(async (tx) => {
        await tx
          .delete(employeeRoles)
          .where(eq(employeeRoles.employeeId, employee.id));
        if (uniqueRoleIds.length > 0) {
          await tx.insert(employeeRoles).values(
            uniqueRoleIds.map((roleId) => ({
              employeeId: employee.id,
              roleId,
            }))
          );
        }
        return tx.query.employeeRoles.findMany({
          where: eq(employeeRoles.employeeId, employee.id),
          with: { role: true },
        });
      });
    }

    return db.transaction(async (tx) => {
      await tx.delete(userRoles).where(eq(userRoles.userId, userId));
      if (uniqueRoleIds.length > 0) {
        await tx.insert(userRoles).values(
          uniqueRoleIds.map((roleId) => ({
            userId,
            roleId,
          }))
        );
      }
      return tx.query.userRoles.findMany({
        where: eq(userRoles.userId, userId),
        with: { role: true },
      });
    });
  }
}

