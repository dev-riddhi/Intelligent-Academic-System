import { pgTable, varchar, date, numeric, uuid, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { examTypeEnum } from "../enums";
import { classes } from "./class";
import { batches } from "./batch";
import { semesters } from "./semester";
import { subjects } from "./subject";
import { academicYears } from "./academic-year";

export const exams = pgTable(
  "exams",
  {
    id: primaryUuid(),
    batchId: uuid("batch_id").references(() => batches.id, { onDelete: "restrict" }),
    classId: uuid("class_id").references(() => classes.id, { onDelete: "restrict" }),
    semesterId: uuid("semester_id").references(() => semesters.id, { onDelete: "restrict" }),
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
    ...timestamps,
  },
  (table) => [
    index("exams_subject_id_idx").on(table.subjectId),
    index("exams_academic_year_id_idx").on(table.academicYearId),
    index("exams_class_idx").on(table.classId),
    index("exams_date_idx").on(table.date),
  ]
);
