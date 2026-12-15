import { pgTable, varchar, integer, uniqueIndex } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";

export const buildings = pgTable(
  "buildings",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 100 }).notNull(),
    code: varchar("code", { length: 20 }).notNull(),
    address: varchar("address", { length: 255 }),
    floors: integer("floors").default(1).notNull(),
    description: varchar("description", { length: 255 }),
    ...timestamps,
  },
  (table) => [uniqueIndex("buildings_code_idx").on(table.code)]
);
