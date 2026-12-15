import { pgTable, varchar, integer, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { programs } from "./program";
import { academicYears } from "./academic-year";
import { semesters } from "./semester";
import { sections } from "./section";

export const classes = pgTable(
  "classes",
  {
    id: primaryUuid(),
    programId: uuid("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "cascade" }),
    academicYearId: uuid("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "restrict" }),
    semesterId: uuid("semester_id").references(() => semesters.id, {
      onDelete: "restrict",
    }),
    sectionId: uuid("section_id").references(() => sections.id, {
      onDelete: "set null",
    }),
    name: varchar("name", { length: 50 }).notNull(),
    semester: integer("semester").notNull(),
    section: varchar("section", { length: 10 }).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("classes_prog_yr_sem_sec_idx").on(
      table.programId,
      table.academicYearId,
      table.semester,
      table.section
    ),
    index("classes_program_id_idx").on(table.programId),
    index("classes_academic_year_id_idx").on(table.academicYearId),
    index("classes_semester_id_idx").on(table.semesterId),
    index("classes_section_id_idx").on(table.sectionId),
  ]
);
