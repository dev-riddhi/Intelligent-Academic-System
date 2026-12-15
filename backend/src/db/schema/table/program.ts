import { sql } from "drizzle-orm";
import { pgTable, varchar, text, integer, numeric, uuid, uniqueIndex, index, check } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps, softDelete } from "../common";
import { departments } from "./department";

export const programs = pgTable(
  "programs",
  {
    id: primaryUuid(),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 100 }).notNull(),
    code: varchar("code", { length: 20 }).notNull(),
    durationYears: integer("duration_years").notNull(),
    totalFee: numeric("total_fee", { precision: 12, scale: 2 })
      .default("0.00")
      .notNull(),
    semesterFee: numeric("semester_fee", { precision: 10, scale: 2 })
      .default("0.00")
      .notNull(),
    description: text("description"),
    ...timestamps,
    ...softDelete,
  },
  (table) => [
    uniqueIndex("programs_name_idx").on(table.name),
    uniqueIndex("programs_code_idx").on(table.code),
    index("programs_department_id_idx").on(table.departmentId),
    check(
      "programs_positive_values_check",
      sql`${table.durationYears} > 0 AND ${table.totalFee} >= 0 AND ${table.semesterFee} >= 0`
    ),
  ]
);
