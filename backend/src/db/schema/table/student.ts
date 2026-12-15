import { sql } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  date,
  boolean,
  uuid,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps, softDelete } from "../common";
import { genderEnum } from "../enums";
import { programs } from "./program";

export const students = pgTable(
  "students",
  {
    id: primaryUuid(),
    email: varchar("email", { length: 255 }).notNull(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    name: varchar("name", { length: 150 }).notNull(),
    phone: varchar("phone", { length: 20 }),
    studentCode: varchar("student_code", { length: 50 }).notNull(),
    rollNumber: varchar("roll_number", { length: 50 }).notNull(),
    programId: uuid("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "restrict" }),
    batch: varchar("batch", { length: 50 }).notNull(),
    dateOfBirth: date("date_of_birth"),
    gender: genderEnum("gender"),
    address: text("address"),
    isActive: boolean("is_active").default(true).notNull(),
    ...timestamps,
    ...softDelete,
  },
  (table) => [
    uniqueIndex("students_email_uq_idx").on(table.email),
    uniqueIndex("students_email_lower_uq_idx").on(sql`lower(${table.email})`),
    uniqueIndex("students_code_idx").on(table.studentCode),
    uniqueIndex("students_roll_number_idx").on(table.rollNumber),
    index("students_program_id_idx").on(table.programId),
    index("students_batch_idx").on(table.batch),
    index("students_is_active_idx").on(table.isActive),
  ]
);
