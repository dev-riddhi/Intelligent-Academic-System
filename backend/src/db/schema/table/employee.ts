import { sql } from "drizzle-orm";
import {
  pgTable,
  varchar,
  boolean,
  date,
  uuid,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps, softDelete } from "../common";
import { employmentTypeEnum } from "../enums";
import { departments } from "./department";

export const employees = pgTable(
  "employees",
  {
    id: primaryUuid(),
    email: varchar("email", { length: 255 }).notNull(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    name: varchar("name", { length: 150 }).notNull(),
    phone: varchar("phone", { length: 20 }),
    employeeCode: varchar("employee_code", { length: 50 }).notNull(),
    departmentId: uuid("department_id").references(() => departments.id, {
      onDelete: "set null",
    }),
    designation: varchar("designation", { length: 100 }).notNull(),
    joiningDate: date("joining_date").defaultNow().notNull(),
    employmentType: employmentTypeEnum("employment_type")
      .default("FULL_TIME")
      .notNull(),
    isFaculty: boolean("is_faculty").default(false).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    ...timestamps,
    ...softDelete,
  },
  (table) => [
    uniqueIndex("employees_email_uq_idx").on(table.email),
    uniqueIndex("employees_email_lower_uq_idx").on(sql`lower(${table.email})`),
    uniqueIndex("employees_code_idx").on(table.employeeCode),
    index("employees_department_id_idx").on(table.departmentId),
    index("employees_is_active_idx").on(table.isActive),
  ]
);
