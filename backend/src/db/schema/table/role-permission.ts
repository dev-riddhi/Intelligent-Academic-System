import { pgTable, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { roles } from "./role";
import { permissions } from "./permission";

export const rolePermissions = pgTable(
  "role_permissions",
  {
    id: primaryUuid(),
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permissionId: uuid("permission_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("role_permissions_role_perm_idx").on(
      table.roleId,
      table.permissionId
    ),
    index("role_permissions_role_id_idx").on(table.roleId),
    index("role_permissions_permission_id_idx").on(table.permissionId),
  ]
);
