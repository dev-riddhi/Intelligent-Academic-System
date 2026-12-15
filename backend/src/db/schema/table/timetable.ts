import { pgTable, varchar, time, uuid, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { dayOfWeekEnum } from "../enums";
import { batches } from "./batch";
import { semesters } from "./semester";
import { subjects } from "./subject";
import { employees } from "./employee";

export const timetables = pgTable(
  "timetables",
  {
    id: primaryUuid(),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => batches.id, { onDelete: "cascade" }),
    semesterId: uuid("semester_id")
      .notNull()
      .references(() => semesters.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    facultyId: uuid("faculty_id")
      .notNull()
      .references(() => employees.id, { onDelete: "restrict" }),
    dayOfWeek: dayOfWeekEnum("day_of_week").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    roomNumber: varchar("room_number", { length: 50 }),
    ...timestamps,
  },
  (table) => [
    index("timetables_batch_semester_day_idx").on(table.batchId, table.semesterId, table.dayOfWeek),
    index("timetables_semester_id_idx").on(table.semesterId),
    index("timetables_faculty_id_idx").on(table.facultyId),
    index("timetables_subject_id_idx").on(table.subjectId),
  ]
);
