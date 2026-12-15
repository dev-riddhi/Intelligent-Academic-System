import { sql } from "drizzle-orm";
import { pgTable, date, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { enrollmentStatusEnum } from "../enums";
import { students } from "./student";
import { programs } from "./program";
import { academicYears } from "./academic-year";
import { classes } from "./class";
import { semesters } from "./semester";

export const studentEnrollments = pgTable(
  "student_enrollments",
  {
    id: primaryUuid(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "restrict" }),
    programId: uuid("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "restrict" }),
    academicYearId: uuid("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "restrict" }),
    semesterId: uuid("semester_id").references(() => semesters.id, {
      onDelete: "restrict",
    }),
    classId: uuid("class_id").references(() => classes.id, {
      onDelete: "set null",
    }),
    enrollmentDate: date("enrollment_date").defaultNow().notNull(),
    status: enrollmentStatusEnum("status").default("ACTIVE").notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("student_enrollments_uq_idx")
      .on(
        table.studentId,
        table.programId,
        table.academicYearId,
        table.semesterId
      )
      .where(sql`${table.semesterId} IS NOT NULL`),
    uniqueIndex("student_enrollments_no_sem_uq_idx")
      .on(table.studentId, table.programId, table.academicYearId)
      .where(sql`${table.semesterId} IS NULL`),
    index("student_enrollments_student_id_idx").on(table.studentId),
    index("student_enrollments_program_id_idx").on(table.programId),
    index("student_enrollments_semester_id_idx").on(table.semesterId),
    index("student_enrollments_class_id_idx").on(table.classId),
    index("student_enrollments_status_idx").on(table.status),
  ]
);
