import { pgTable, varchar, text, uniqueIndex } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";

export const schools = pgTable(
  "schools",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 150 }).notNull(),
    code: varchar("code", { length: 20 }).notNull(),
    description: text("description"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("schools_name_idx").on(table.name),
    uniqueIndex("schools_code_idx").on(table.code),
  ]
);
