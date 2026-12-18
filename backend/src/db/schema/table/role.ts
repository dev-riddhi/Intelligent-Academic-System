import { pgTable, varchar, boolean, numeric, uniqueIndex } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";

export const roles = pgTable(
  "roles",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 100 }).notNull(),
    description: varchar("description", { length: 255 }),
    isSystem: boolean("is_system").default(false).notNull(),
    salary: numeric("salary", { precision: 12, scale: 2 })
      .default("0.00")
      .notNull(),
    ...timestamps,
  },
  (table) => [uniqueIndex("roles_name_idx").on(table.name)]
);
