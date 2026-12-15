import { sql } from "drizzle-orm";
import { pgTable, varchar, integer, uuid, uniqueIndex, index, check } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { departments } from "./department";
import { programs } from "./program";

export const courses = pgTable(
  "courses",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 100 }).notNull(),
    code: varchar("code", { length: 20 }).notNull(),
    credits: integer("credits").default(3).notNull(),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "restrict" }),
    programId: uuid("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "restrict" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("courses_code_idx").on(table.code),
    index("courses_name_idx").on(table.name),
    index("courses_department_id_idx").on(table.departmentId),
    index("courses_program_id_idx").on(table.programId),
    check("courses_credits_positive_check", sql`${table.credits} > 0`),
  ]
);
