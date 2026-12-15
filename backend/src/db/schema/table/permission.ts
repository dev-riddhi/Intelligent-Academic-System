import { pgTable, varchar, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";

export const permissions = pgTable(
  "permissions",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 100 }).notNull(),
    description: varchar("description", { length: 255 }),
    module: varchar("module", { length: 100 }).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("permissions_name_idx").on(table.name),
    index("permissions_module_idx").on(table.module),
  ]
);
