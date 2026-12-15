import { sql } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  boolean,
  uuid,
  primaryKey,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { employees } from "./employee";
import { departments } from "./department";

export const permissions = pgTable(
  "permissions",
  {
    id: primaryUuid(),
    key: varchar("key", { length: 100 }).notNull(),
    description: text("description"),
    module: varchar("module", { length: 50 }).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("permissions_key_uq_idx").on(table.key),
    index("permissions_module_idx").on(table.module),
  ]
);

export const roles = pgTable(
  "roles",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 100 }).notNull(),
    description: text("description"),
    isSystem: boolean("is_system").default(false).notNull(),
    ...timestamps,
  },
  (table) => [uniqueIndex("roles_name_uq_idx").on(table.name)]
);

export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permissionId: uuid("permission_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.roleId, table.permissionId] })]
);

export const employeeRoles = pgTable(
  "employee_roles",
  {
    id: primaryUuid(),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => employees.id, { onDelete: "cascade" }),
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    departmentId: uuid("department_id").references(() => departments.id, {
      onDelete: "cascade",
    }),
    ...timestamps,
  },
  (table) => [
    index("employee_roles_employee_id_idx").on(table.employeeId),
    index("employee_roles_role_id_idx").on(table.roleId),
    index("employee_roles_department_id_idx").on(table.departmentId),
    uniqueIndex("employee_roles_scope_uq_idx").on(
      table.employeeId,
      table.roleId,
      sql`COALESCE(${table.departmentId}, '00000000-0000-0000-0000-000000000000'::uuid)`
    ),
  ]
);
