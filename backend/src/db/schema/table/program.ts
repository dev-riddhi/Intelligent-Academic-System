import { sql } from "drizzle-orm";
import {
  check,
  index,
  pgTable,
  real,
  text,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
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
    durationYears: real("duration_years").notNull(),
    description: text("description"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("programs_name_idx").on(table.name),
    uniqueIndex("programs_code_idx").on(table.code),
    index("programs_department_id_idx").on(table.departmentId),
    check(
      "programs_duration_years_half_step_check",
      sql`${table.durationYears} > 0 AND ${table.durationYears} * 2 = floor(${table.durationYears} * 2)`
    ),
  ]
);
