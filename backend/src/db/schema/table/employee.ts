import {
  pgTable,
  varchar,
  boolean,
  date,
  numeric,
  uuid,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { employmentTypeEnum } from "../enums";
import { departments } from "./department";
import { users } from "./user";

export const employees = pgTable(
  "employees",
  {
    id: primaryUuid(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    employeeCode: varchar("employee_code", { length: 50 }).notNull(),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "restrict" }),
    designation: varchar("designation", { length: 100 }).notNull(),
    joiningDate: date("joining_date").notNull(),
    employmentType: employmentTypeEnum("employment_type")
      .default("FULL_TIME")
      .notNull(),
    isFaculty: boolean("is_faculty").default(true).notNull(),
    baseSalary: numeric("base_salary", { precision: 12, scale: 2 })
      .default("0.00")
      .notNull(),
    extraSalary: numeric("extra_salary", { precision: 12, scale: 2 })
      .default("0.00")
      .notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("employees_user_id_idx").on(table.userId),
    uniqueIndex("employees_code_idx").on(table.employeeCode),
    index("employees_department_id_idx").on(table.departmentId),
    index("employees_is_faculty_idx").on(table.isFaculty),
  ]
);
