import { sql } from "drizzle-orm";
import { pgTable, varchar, uuid, index, check } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { moderatorRoleEnum } from "../enums";
import { departments } from "./department";
import { academicYears } from "./academic-year";
import { exams } from "./exam";
import { employees } from "./employee";

export const examModerationCommittees = pgTable(
  "exam_moderation_committees",
  {
    id: primaryUuid(),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    academicYearId: uuid("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "restrict" }),
    examId: uuid("exam_id").references(() => exams.id, {
      onDelete: "cascade",
    }),
    employeeId: uuid("employee_id").references(() => employees.id, {
      onDelete: "cascade",
    }),
    externalName: varchar("external_name", { length: 150 }),
    externalEmail: varchar("external_email", { length: 255 }),
    externalInstitution: varchar("external_institution", { length: 150 }),
    role: moderatorRoleEnum("role").default("INTERNAL_MODERATOR").notNull(),
    ...timestamps,
  },
  (table) => [
    index("exam_mod_committees_dept_year_idx").on(
      table.departmentId,
      table.academicYearId
    ),
    index("exam_mod_committees_exam_id_idx").on(table.examId),
    check(
      "exam_mod_committees_member_check",
      sql`${table.employeeId} IS NOT NULL OR ${table.externalName} IS NOT NULL`
    ),
  ]
);
