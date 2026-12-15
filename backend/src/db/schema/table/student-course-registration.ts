import { pgTable, varchar, timestamp, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { courseRegistrationStatusEnum } from "../enums";
import { studentEnrollments } from "./student-enrollment";
import { subjects } from "./subject";
import { employees } from "./employee";

export const studentCourseRegistrations = pgTable(
  "student_course_registrations",
  {
    id: primaryUuid(),
    enrollmentId: uuid("enrollment_id")
      .notNull()
      .references(() => studentEnrollments.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
    status: courseRegistrationStatusEnum("status")
      .default("ADVISOR_PENDING")
      .notNull(),
    approvedBy: uuid("approved_by").references(() => employees.id, {
      onDelete: "set null",
    }),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    remarks: varchar("remarks", { length: 255 }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("student_course_reg_enroll_subj_uq_idx").on(
      table.enrollmentId,
      table.subjectId
    ),
    index("student_course_reg_subject_id_idx").on(table.subjectId),
    index("student_course_reg_status_idx").on(table.status),
  ]
);
