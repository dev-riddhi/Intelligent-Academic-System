import { eq } from "drizzle-orm";
import { db } from "../../db";
import { employees, employeeRoles, permissions, rolePermissions, roles } from "../../db/schema";

// Read assignments on every protected request so revocations affect open sessions.
export async function getEmployeeAccess(userId: string) {
  const rows = await db.select({ role: roles.name, permission: permissions.name })
    .from(employees)
    .innerJoin(employeeRoles, eq(employeeRoles.employeeId, employees.id))
    .innerJoin(roles, eq(roles.id, employeeRoles.roleId))
    .leftJoin(rolePermissions, eq(rolePermissions.roleId, roles.id))
    .leftJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(eq(employees.userId, userId));
  const grants = new Set<string>();
  for (const { permission } of rows) {
    if (!permission) continue;
    grants.add(permission);
    if (permission.endsWith(":write") || permission === "users:delete") {
      grants.add(permission.split(":")[0] + ":read");
    }
  }
  return { roles: [...new Set(rows.map(row => row.role))], permissions: [...grants] };
}
