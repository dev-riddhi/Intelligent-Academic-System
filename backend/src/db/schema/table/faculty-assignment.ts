import { pgTable, boolean, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { assignmentRoleEnum } from "../enums";
import { employees } from "./employee";
import { subjects } from "./subject";
import { classes } from "./class";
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
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    academicYearId: uuid("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "restrict" }),
    assignmentRole: assignmentRoleEnum("assignment_role")
      .default("PRIMARY_FACULTY")
      .notNull(),
    isPrimary: boolean("is_primary").default(true).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("faculty_assignments_uq_idx").on(
      table.employeeId,
      table.subjectId,
      table.classId,
      table.academicYearId
    ),
    index("faculty_assignments_employee_id_idx").on(table.employeeId),
    index("faculty_assignments_subject_id_idx").on(table.subjectId),
    index("faculty_assignments_class_id_idx").on(table.classId),
  ]
);
