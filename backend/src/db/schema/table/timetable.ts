import { pgTable, varchar, time, uuid, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { dayOfWeekEnum } from "../enums";
import { classes } from "./class";
import { subjects } from "./subject";
import { employees } from "./employee";
import { academicYears } from "./academic-year";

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
    dayOfWeek: dayOfWeekEnum("day_of_week").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    roomNumber: varchar("room_number", { length: 50 }),
    ...timestamps,
  },
  (table) => [
    index("timetables_class_day_idx").on(table.classId, table.dayOfWeek),
    index("timetables_faculty_id_idx").on(table.facultyId),
    index("timetables_subject_id_idx").on(table.subjectId),
  ]
);
