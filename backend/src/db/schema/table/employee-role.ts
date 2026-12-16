import { pgTable, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { employees } from "./employee";
import { roles } from "./role";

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
    ...timestamps,
  },
  (table) => [
    uniqueIndex("employee_roles_employee_role_idx").on(
      table.employeeId,
      table.roleId
    ),
    index("employee_roles_employee_id_idx").on(table.employeeId),
    index("employee_roles_role_id_idx").on(table.roleId),
  ]
);
