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
type CreateRoleInput = { name: string; description?: string; salary?: number; permissionIds: string[] };
type UpdateRoleInput = { name?: string; description?: string; salary?: number; permissionIds?: string[] };

import { SEED_PERMISSIONS } from "../../../db/permissions";

export class RolesModel {
  static async ensureDefaultPermissions() {
    const existing = await db.select({ name: permissions.name }).from(permissions);
    const names = new Set(existing.map(p => p.name));
    const missing = SEED_PERMISSIONS.filter(p => !names.has(p.name));
    if (missing.length) await db.insert(permissions).values(missing).onConflictDoNothing();
  }

  static async listPermissions() {
    await this.ensureDefaultPermissions();
    const rows = await db.select().from(permissions);
    return [...new Map(rows.map(p => [p.name, p])).values()];
  }

  static async listRoles() {
    const catalog = new Map((await this.listPermissions()).map(p => [p.name, p]));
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
      salary: Number(r.salary || 0),
      createdAt: r.createdAt,
      permissions: [...new Map(r.rolePermissions.map(rp => [rp.permission.name, catalog.get(rp.permission.name) ?? rp.permission])).values()],
    }));
  }

  static async createRole(input: CreateRoleInput) {
    return db.transaction(async (tx) => {
      const [created] = await tx
        .insert(roles)
        .values({
          name: input.name.trim(),
          description: input.description?.trim() || null,
          salary: (input.salary ?? 0).toFixed(2),
          isSystem: false,
        })
        .returning();

      if (input.permissionIds.length > 0) {
        await tx.insert(rolePermissions).values(
          input.permissionIds.map((permissionId) => ({
            roleId: created.id,
            permissionId,
          }))
        );
      }

      const full = await tx.query.roles.findFirst({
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
        salary: Number(created.salary || 0),
        createdAt: created.createdAt,
        permissions: full?.rolePermissions.map((rp) => rp.permission) || [],
      };
    });
  }

  static async updateRole(id: string, input: UpdateRoleInput) {
    return db.transaction(async (tx) => {
      const existing = await tx.query.roles.findFirst({
        where: eq(roles.id, id),
      });
      if (!existing) return null;

      if (input.name !== undefined || input.description !== undefined || input.salary !== undefined) {
        await tx
          .update(roles)
          .set({
            ...(input.name !== undefined ? { name: input.name.trim() } : {}),
            ...(input.description !== undefined
              ? { description: input.description.trim() || null }
              : {}),
            ...(input.salary !== undefined ? { salary: input.salary.toFixed(2) } : {}),
          })
          .where(eq(roles.id, id));
      }

      if (input.permissionIds !== undefined) {
        await tx.delete(rolePermissions).where(eq(rolePermissions.roleId, id));
        if (input.permissionIds.length > 0) {
          await tx.insert(rolePermissions).values(
            input.permissionIds.map((permissionId) => ({
              roleId: id,
              permissionId,
            }))
          );
        }
      }

      const full = await tx.query.roles.findFirst({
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
        salary: Number(full!.salary || 0),
        createdAt: full!.createdAt,
        permissions: full!.rolePermissions.map((rp) => rp.permission),
      };
    });
  }

  static async updateRoleSalary(id: string, salary: number) {
    const [updated] = await db
      .update(roles)
      .set({ salary: salary.toFixed(2), updatedAt: new Date() })
      .where(eq(roles.id, id))
      .returning();
    if (!updated) return null;
    return {
      id: updated.id,
      name: updated.name,
      description: updated.description,
      isSystem: updated.isSystem,
      salary: Number(updated.salary || 0),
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

