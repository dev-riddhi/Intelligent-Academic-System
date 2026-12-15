import { sql } from "drizzle-orm";
import { pgTable, varchar, date, numeric, timestamp, uuid, index, check } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps, softDelete } from "../common";
import { examTypeEnum, examStatusEnum } from "../enums";
import { subjects } from "./subject";
import { academicYears } from "./academic-year";
import { employees } from "./employee";

export const exams = pgTable(
  "exams",
  {
    id: primaryUuid(),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    academicYearId: uuid("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 100 }).notNull(),
    examType: examTypeEnum("exam_type").notNull(),
    date: date("date").notNull(),
    totalMarks: numeric("total_marks", { precision: 5, scale: 2 }).notNull(),
    passingMarks: numeric("passing_marks", { precision: 5, scale: 2 }).notNull(),
    status: examStatusEnum("status").default("DRAFT").notNull(),
    publishedBy: uuid("published_by").references(() => employees.id, {
      onDelete: "set null",
    }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
    ...softDelete,
  },
  (table) => [
    index("exams_subject_id_idx").on(table.subjectId),
    index("exams_academic_year_id_idx").on(table.academicYearId),
    index("exams_year_subject_idx").on(table.academicYearId, table.subjectId),
    index("exams_date_idx").on(table.date),
    index("exams_status_idx").on(table.status),
    check(
      "exams_marks_check",
      sql`${table.totalMarks} > 0 AND ${table.passingMarks} >= 0 AND ${table.passingMarks} <= ${table.totalMarks}`
    ),
  ]
);
