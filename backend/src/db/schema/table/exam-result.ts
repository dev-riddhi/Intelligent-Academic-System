import { pgTable, varchar, numeric, boolean, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { exams } from "./exam";
import { students } from "./student";

export const examResults = pgTable(
  "exam_results",
  {
    id: primaryUuid(),
    examId: uuid("exam_id")
      .notNull()
      .references(() => exams.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    marksObtained: numeric("marks_obtained", { precision: 5, scale: 2 }).notNull(),
    grade: varchar("grade", { length: 5 }),
    remarks: varchar("remarks", { length: 255 }),
    isAbsent: boolean("is_absent").default(false).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("exam_results_exam_student_idx").on(table.examId, table.studentId),
    index("exam_results_student_id_idx").on(table.studentId),
  ]
);
