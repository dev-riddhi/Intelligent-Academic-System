import { sql } from "drizzle-orm";
import { pgTable, date, time, uuid, index, check } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { examScheduleStatusEnum } from "../enums";
import { exams } from "./exam";
import { classes } from "./class";
import { rooms } from "./room";
import { employees } from "./employee";

export const examSchedules = pgTable(
  "exam_schedules",
  {
    id: primaryUuid(),
    examId: uuid("exam_id")
      .notNull()
      .references(() => exams.id, { onDelete: "cascade" }),
    classId: uuid("class_id").references(() => classes.id, {
      onDelete: "set null",
    }),
    roomId: uuid("room_id").references(() => rooms.id, {
      onDelete: "set null",
    }),
    invigilatorId: uuid("invigilator_id").references(() => employees.id, {
      onDelete: "set null",
    }),
    createdBy: uuid("created_by").references(() => employees.id, {
      onDelete: "set null",
    }),
    examDate: date("exam_date").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    status: examScheduleStatusEnum("status").default("DRAFT").notNull(),
    ...timestamps,
  },
  (table) => [
    index("exam_schedules_exam_id_idx").on(table.examId),
    index("exam_schedules_date_room_idx").on(table.examDate, table.roomId),
    index("exam_schedules_class_id_idx").on(table.classId),
    check(
      "exam_schedules_time_order_check",
      sql`${table.endTime} > ${table.startTime}`
    ),
  ]
);
