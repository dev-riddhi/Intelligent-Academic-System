import { pgTable, varchar, date, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { attendanceStatusEnum } from "../enums";
import { students } from "./student";
import { classes } from "./class";
import { subjects } from "./subject";
import { timetables } from "./timetable";

export const attendance = pgTable(
  "attendance",
  {
    id: primaryUuid(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    timetableId: uuid("timetable_id").references(() => timetables.id, {
      onDelete: "set null",
    }),
    date: date("date").notNull(),
    status: attendanceStatusEnum("status").notNull(),
    remarks: varchar("remarks", { length: 255 }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("attendance_student_subject_date_idx").on(
      table.studentId,
      table.subjectId,
      table.date,
      table.timetableId
    ),
    index("attendance_date_status_idx").on(table.date, table.status),
    index("attendance_student_id_idx").on(table.studentId),
    index("attendance_class_id_idx").on(table.classId),
  ]
);
