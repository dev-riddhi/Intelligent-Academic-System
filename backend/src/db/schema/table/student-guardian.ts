import { pgTable, varchar, uuid, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { students } from "./student";

export const studentGuardians = pgTable(
  "student_guardians",
  {
    id: primaryUuid(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    motherName: varchar("mother_name", { length: 100 }),
    fatherName: varchar("father_name", { length: 100 }),
    motherPhone: varchar("mother_phone", { length: 100 }),
    fatherPhone: varchar("father_phone", { length: 100 }),
    occupation: varchar("occupation", { length: 100 }),
    ...timestamps,
  },
  (table) => [
    index("student_guardians_student_id_idx").on(table.studentId),
  ]
);
