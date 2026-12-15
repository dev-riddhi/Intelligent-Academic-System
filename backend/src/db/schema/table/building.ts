import { sql } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  integer,
  boolean,
  uniqueIndex,
  index,
  check,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";

export const buildings = pgTable(
  "buildings",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 150 }).notNull(),
    code: varchar("code", { length: 20 }).notNull(),
    address: text("address"),
    totalFloors: integer("total_floors").default(1).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("buildings_name_uq_idx").on(table.name),
    uniqueIndex("buildings_code_uq_idx").on(table.code),
    index("buildings_is_active_idx").on(table.isActive),
    check("buildings_total_floors_positive_check", sql`${table.totalFloors} > 0`),
  ]
);
