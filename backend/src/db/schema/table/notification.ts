import { pgTable, varchar, text, boolean, timestamp, uuid, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { notificationTypeEnum } from "../enums";
import { students } from "./student";
import { employees } from "./employee";

export const notifications = pgTable(
  "notifications",
  {
    id: primaryUuid(),
    studentId: uuid("student_id").references(() => students.id, {
      onDelete: "cascade",
    }),
    employeeId: uuid("employee_id").references(() => employees.id, {
      onDelete: "cascade",
    }),
    title: varchar("title", { length: 150 }).notNull(),
    message: text("message").notNull(),
    type: notificationTypeEnum("type").default("INFO").notNull(),
    isRead: boolean("is_read").default(false).notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("notifications_student_read_idx").on(table.studentId, table.isRead),
    index("notifications_employee_read_idx").on(table.employeeId, table.isRead),
  ]
);
