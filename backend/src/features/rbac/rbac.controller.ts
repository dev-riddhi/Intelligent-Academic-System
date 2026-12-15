import { Context } from "hono";
import { and, desc, eq, isNull } from "drizzle-orm";
import { AppEnv, GLOBAL_RBAC_ROLES } from "../../middleware/auth.middleware";
import { getEffectiveRoleAssignments } from "../../middleware/rbac.middleware";
import { AppError } from "../../middleware/error.middleware";
import { db } from "../../db/index";
import {
  departments,
  employeeRoles,
  employees,
  programs,
  roles,
} from "../../db/schema/index";

export class RbacController {
  static async listRoleAssignments(c: Context<AppEnv>) {
    const employeeId = c.req.query("employeeId") || c.req.query("userId");

    const data = await db.query.employeeRoles.findMany({
      where: employeeId ? eq(employeeRoles.employeeId, employeeId) : undefined,
      orderBy: [desc(employeeRoles.createdAt)],
      with: {
        employee: {
          columns: {
            id: true,
            email: true,
            name: true,
            employeeCode: true,
            designation: true,
          },
        },
        role: true,
        department: true,
      },
    });

    return c.json({ success: true, data });
  }

  static async assignRole(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      employeeId: string;
      roleId: string;
      departmentId?: string | null;
    };

    const [emp, role] = await Promise.all([
      db.query.employees.findFirst({
        where: and(
          eq(employees.id, data.employeeId),
          isNull(employees.deletedAt)
        ),
      }),
      db.query.roles.findFirst({
        where: eq(roles.id, data.roleId),
      }),
    ]);

    if (!emp) throw new AppError(404, "Target employee not found");
    if (!role) throw new AppError(404, "Target role not found");

    if (data.departmentId) {
      const dept = await db.query.departments.findFirst({
        where: eq(departments.id, data.departmentId),
      });
      if (!dept) throw new AppError(404, "Department not found");
    }

    const [created] = await db
      .insert(employeeRoles)
      .values({
        employeeId: data.employeeId,
        roleId: data.roleId,
        departmentId: data.departmentId ?? null,
      })
      .returning();

    return c.json({ success: true, data: created }, 201);
  }

  static async revokeRole(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const [deleted] = await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.id, id))
      .returning();

    if (!deleted) {
      throw new AppError(404, "Employee role assignment not found");
    }

    return c.json({
      success: true,
      message: "Role assignment revoked successfully",
      data: deleted,
    });
  }

  static async listScopedDepartments(c: Context<AppEnv>) {
    const user = c.get("user");
    const effective = getEffectiveRoleAssignments(user);
    const allDepts = await db.query.departments.findMany({
      orderBy: [desc(departments.createdAt)],
      with: { programs: { where: isNull(programs.deletedAt) } },
    });

    const isGlobal = effective.some((a) =>
      (GLOBAL_RBAC_ROLES as readonly string[]).includes(a.role)
    );
    if (isGlobal) {
      return c.json({ success: true, data: allDepts });
    }

    const allowedDeptIds = new Set(
      effective
        .map((a) => a.departmentId)
        .filter((x): x is string => Boolean(x))
    );

    const filtered = allDepts.filter((d) => allowedDeptIds.has(d.id));
    return c.json({ success: true, data: filtered });
  }
}
