import { pgTable, varchar, text, integer, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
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
    durationYears: integer("duration_years").notNull(),
    description: text("description"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("programs_name_idx").on(table.name),
    uniqueIndex("programs_code_idx").on(table.code),
    index("programs_department_id_idx").on(table.departmentId),
  ]
);
