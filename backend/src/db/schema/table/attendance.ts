import {
  pgTable,
  varchar,
  date,
  time,
  uuid,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps, softDelete } from "../common";
import {
  employeeAttendanceStatusEnum,
  studentAttendanceStatusEnum,
} from "../enums";
import { employees } from "./employee";
import { students } from "./student";
import { courses } from "./course";

export const employeeAttendance = pgTable(
  "employee_attendance",
  {
    id: primaryUuid(),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => employees.id, { onDelete: "restrict" }),
    date: date("date").notNull(),
    checkIn: time("check_in"),
    checkOut: time("check_out"),
    status: employeeAttendanceStatusEnum("status").notNull(),
    remarks: varchar("remarks", { length: 255 }),
    ...timestamps,
    ...softDelete,
  },
  (table) => [
    uniqueIndex("employee_attendance_emp_date_uq_idx").on(
      table.employeeId,
      table.date
    ),
    index("employee_attendance_date_status_idx").on(table.date, table.status),
  ]
);

export const studentAttendance = pgTable(
  "student_attendance",
  {
    id: primaryUuid(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "restrict" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    status: studentAttendanceStatusEnum("status").notNull(),
    markedByEmployeeId: uuid("marked_by_employee_id").references(
      () => employees.id,
      { onDelete: "set null" }
    ),
    remarks: varchar("remarks", { length: 255 }),
    ...timestamps,
    ...softDelete,
  },
  (table) => [
    uniqueIndex("student_attendance_stu_course_date_uq_idx").on(
      table.studentId,
      table.courseId,
      table.date
    ),
    index("student_attendance_course_date_idx").on(table.courseId, table.date),
    index("student_attendance_date_status_idx").on(table.date, table.status),
  ]
);
