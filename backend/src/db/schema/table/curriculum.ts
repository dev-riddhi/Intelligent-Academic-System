import { pgTable, varchar, uuid, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { programs } from "./program";
import { academicYears } from "./academic-year";

export const curriculums = pgTable(
  "curriculums",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 100 }).notNull(),
    programId: uuid("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "restrict" }),
    academicYearId: uuid("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "restrict" }),
    ...timestamps,
  },
  (table) => [
    index("curriculums_name_idx").on(table.name),
    index("curriculums_program_id_idx").on(table.programId),
    index("curriculums_academic_year_id_idx").on(table.academicYearId),
  ]
);
