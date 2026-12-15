import { pgTable, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { users } from "./user";
import { roles } from "./role";

export const userRoles = pgTable(
  "user_roles",
  {
    id: primaryUuid(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("user_roles_user_role_idx").on(table.userId, table.roleId),
    index("user_roles_user_id_idx").on(table.userId),
    index("user_roles_role_id_idx").on(table.roleId),
  ]
);
