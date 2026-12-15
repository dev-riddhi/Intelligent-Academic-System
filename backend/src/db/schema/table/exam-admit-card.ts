import { pgTable, varchar, boolean, timestamp, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { students } from "./student";
import { academicYears } from "./academic-year";
import { semesters } from "./semester";
import { employees } from "./employee";

export const examAdmitCards = pgTable(
  "exam_admit_cards",
  {
    id: primaryUuid(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "restrict" }),
    academicYearId: uuid("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "restrict" }),
    semesterId: uuid("semester_id")
      .notNull()
      .references(() => semesters.id, { onDelete: "restrict" }),
    admitNumber: varchar("admit_number", { length: 64 }).notNull(),
    financeCleared: boolean("finance_cleared").default(false).notNull(),
    libraryCleared: boolean("library_cleared").default(true).notNull(),
    attendanceCleared: boolean("attendance_cleared").default(true).notNull(),
    isIssued: boolean("is_issued").default(false).notNull(),
    issuedBy: uuid("issued_by").references(() => employees.id, {
      onDelete: "set null",
    }),
    issuedAt: timestamp("issued_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("exam_admit_cards_number_uq_idx").on(table.admitNumber),
    uniqueIndex("exam_admit_cards_student_yr_sem_uq_idx").on(
      table.studentId,
      table.academicYearId,
      table.semesterId
    ),
    index("exam_admit_cards_issued_idx").on(table.isIssued),
  ]
);
