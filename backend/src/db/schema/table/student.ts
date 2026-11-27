import {
  pgTable,
  varchar,
  text,
  date,
  uuid,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { genderEnum } from "../enums";
import { users } from "./user";

export const students = pgTable(
  "students",
  {
    id: primaryUuid(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    studentCode: varchar("student_code", { length: 50 }).notNull(),
    rollNumber: varchar("roll_number", { length: 50 }).notNull(),
    dateOfBirth: date("date_of_birth").notNull(),
    gender: genderEnum("gender").notNull(),
    bloodGroup: varchar("blood_group", { length: 10 }),
    guardianName: varchar("guardian_name", { length: 100 }),
    guardianPhone: varchar("guardian_phone", { length: 20 }),
    address: text("address"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("students_user_id_idx").on(table.userId),
    uniqueIndex("students_code_idx").on(table.studentCode),
    uniqueIndex("students_roll_number_idx").on(table.rollNumber),
  ]
);
