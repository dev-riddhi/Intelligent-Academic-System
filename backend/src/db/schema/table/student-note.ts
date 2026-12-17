import { sql } from "drizzle-orm";
import { pgTable, text, varchar, uuid, index, check } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { users } from "./user";
import { students } from "./student";
import { classes } from "./class";

// A personal note belongs to a student. Staff publications belong to a class.
export const studentNotes = pgTable("student_notes", {
  id: primaryUuid(),
  title: varchar("title", { length: 150 }).notNull(),
  body: text("body").notNull(),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
  studentId: uuid("student_id").references(() => students.id, { onDelete: "cascade" }),
  classId: uuid("class_id").references(() => classes.id, { onDelete: "cascade" }),
  ...timestamps,
}, table => [
  check("student_notes_one_audience", sql`(${table.studentId} is null) <> (${table.classId} is null)`),
  index("student_notes_student_idx").on(table.studentId),
  index("student_notes_class_idx").on(table.classId),
]);
