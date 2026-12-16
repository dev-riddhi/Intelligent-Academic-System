import { pgTable, varchar, date, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { attendanceStatusEnum } from "../enums";
import { employees } from "./employee";

export const employeeAttendance = pgTable(
  "employee_attendance",
  {
    id: primaryUuid(),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => employees.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    status: attendanceStatusEnum("status").notNull(),
    remarks: varchar("remarks", { length: 255 }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("employee_attendance_emp_date_idx").on(table.employeeId, table.date),
    index("employee_attendance_date_status_idx").on(table.date, table.status),
  ]
);
