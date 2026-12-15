import { pgTable, varchar, integer, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { departments } from "./department";
import { batches } from "./batch";
import { semesters } from "./semester";

export const courses = pgTable(
  "courses",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 100 }).notNull(),
    code: varchar("code", { length: 20 }).notNull(),
    credits: integer("credits").default(3).notNull(),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "restrict" }),
    batchId: uuid("batch_id").references(() => batches.id, {
      onDelete: "set null",
    }),
    semesterId: uuid("semester_id").references(() => semesters.id, {
      onDelete: "set null",
    }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("courses_code_idx").on(table.code),
    index("courses_name_idx").on(table.name),
    index("courses_department_id_idx").on(table.departmentId),
    index("courses_batch_id_idx").on(table.batchId),
    index("courses_semester_id_idx").on(table.semesterId),
  ]
);
