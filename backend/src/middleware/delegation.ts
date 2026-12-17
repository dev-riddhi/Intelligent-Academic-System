import { eq, inArray } from "drizzle-orm";
import { db } from "../db";
import { permissions, rolePermissions } from "../db/schema";
import type { AuthUserPayload } from "./auth.middleware";
import { AppError } from "./error.middleware";

// Apply the same delegation rule when assigning roles through the employee editor.
export async function checkDelegation(user: AuthUserPayload, input: { roleIds?: string[]; permissionIds?: string[] }) {
  if (user.role === "admin") return;
  const grants = new Set(user.permissions);
  if (!grants.has("roles:write")) throw new AppError(403, "Role management permission required.");
  const names = input.roleIds?.length
    ? await db.select({ name: permissions.name }).from(permissions)
        .innerJoin(rolePermissions, eq(permissions.id, rolePermissions.permissionId))
        .where(inArray(rolePermissions.roleId, input.roleIds))
    : input.permissionIds?.length
      ? await db.select({ name: permissions.name }).from(permissions).where(inArray(permissions.id, input.permissionIds))
      : [];
  if (names.some(row => !grants.has(row.name))) throw new AppError(403, "You can only grant permissions you hold.");
}
