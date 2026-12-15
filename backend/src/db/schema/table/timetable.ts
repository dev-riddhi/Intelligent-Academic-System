import { sql } from "drizzle-orm";
import { pgTable, varchar, time, timestamp, uuid, index, check } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { dayOfWeekEnum, routineStatusEnum } from "../enums";
import { classes } from "./class";
import { subjects } from "./subject";
import { employees } from "./employee";
import { academicYears } from "./academic-year";
import { rooms } from "./room";

export const timetables = pgTable(
  "timetables",
  {
    id: primaryUuid(),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    facultyId: uuid("faculty_id")
      .notNull()
      .references(() => employees.id, { onDelete: "restrict" }),
    academicYearId: uuid("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "restrict" }),
    roomId: uuid("room_id").references(() => rooms.id, {
      onDelete: "set null",
    }),
    dayOfWeek: dayOfWeekEnum("day_of_week").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    roomNumber: varchar("room_number", { length: 50 }),
    status: routineStatusEnum("status").default("DRAFT").notNull(),
    createdBy: uuid("created_by").references(() => employees.id, {
      onDelete: "set null",
    }),
    approvedBy: uuid("approved_by").references(() => employees.id, {
      onDelete: "set null",
    }),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("timetables_class_day_idx").on(table.classId, table.dayOfWeek),
    index("timetables_faculty_id_idx").on(table.facultyId),
    index("timetables_subject_id_idx").on(table.subjectId),
    index("timetables_room_id_idx").on(table.roomId),
    index("timetables_status_idx").on(table.status),
    index("timetables_year_faculty_day_idx").on(
      table.academicYearId,
      table.facultyId,
      table.dayOfWeek
    ),
    check(
      "timetables_time_order_check",
      sql`${table.endTime} > ${table.startTime}`
    ),
  ]
);
