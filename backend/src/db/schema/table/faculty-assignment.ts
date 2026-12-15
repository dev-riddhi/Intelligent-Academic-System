import { pgTable, boolean, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { employees } from "./employee";
import { subjects } from "./subject";
import { batches } from "./batch";
import { semesters } from "./semester";
import { academicYears } from "./academic-year";

export const facultyAssignments = pgTable(
  "faculty_assignments",
  {
    id: primaryUuid(),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => employees.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => batches.id, { onDelete: "cascade" }),
    semesterId: uuid("semester_id")
      .notNull()
      .references(() => semesters.id, { onDelete: "cascade" }),
    academicYearId: uuid("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "restrict" }),
    isPrimary: boolean("is_primary").default(true).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("faculty_assignments_uq_idx").on(
      table.employeeId,
      table.subjectId,
      table.batchId,
      table.semesterId,
      table.academicYearId
    ),
    index("faculty_assignments_employee_id_idx").on(table.employeeId),
    index("faculty_assignments_subject_id_idx").on(table.subjectId),
    index("faculty_assignments_batch_id_idx").on(table.batchId),
    index("faculty_assignments_semester_id_idx").on(table.semesterId),
  ]
);
