import { sql } from "drizzle-orm";
import { pgTable, varchar, date, boolean, uniqueIndex, index, check } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";

export const academicYears = pgTable(
  "academic_years",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 50 }).notNull(),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    isCurrent: boolean("is_current").default(false).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("academic_years_name_idx").on(table.name),
    index("academic_years_is_current_idx").on(table.isCurrent),
    uniqueIndex("academic_years_single_current_idx")
      .on(table.isCurrent)
      .where(sql`${table.isCurrent} = true`),
    check(
      "academic_years_date_order_check",
      sql`${table.endDate} > ${table.startDate}`
    ),
  ]
);
