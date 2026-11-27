import { pgTable, varchar, text, uniqueIndex } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";

export const departments = pgTable(
  "departments",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 100 }).notNull(),
    code: varchar("code", { length: 20 }).notNull(),
    description: text("description"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("departments_name_idx").on(table.name),
    uniqueIndex("departments_code_idx").on(table.code),
  ]
);
