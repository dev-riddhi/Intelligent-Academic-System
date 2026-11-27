import { pgTable, varchar, integer, uniqueIndex } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";

export const semesters = pgTable(
  "semesters",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 50 }).notNull(),
    number: integer("number").notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("semesters_name_idx").on(table.name),
    uniqueIndex("semesters_number_idx").on(table.number),
  ]
);
