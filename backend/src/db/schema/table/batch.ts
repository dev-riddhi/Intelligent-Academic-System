import { pgTable, varchar, uuid, numeric, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { programs } from "./program";
import { academicYears } from "./academic-year";

export const batches = pgTable(
  "batches",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 100 }).notNull(),
    programId: uuid("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "cascade" }),
    academicYearId: uuid("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "restrict" }),
    totalFee: numeric("total_fee", { precision: 12, scale: 2 }).default("0").notNull(),
    ...timestamps,
  },
  (table) => [
    index("batches_name_idx").on(table.name),
    index("batches_program_id_idx").on(table.programId),
    index("batches_academic_year_id_idx").on(table.academicYearId),
  ]
);
