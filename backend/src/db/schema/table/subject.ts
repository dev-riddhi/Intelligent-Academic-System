import { pgTable, varchar, integer, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { subjectTypeEnum } from "../enums";
import { departments } from "./department";

export const subjects = pgTable(
  "subjects",
  {
    id: primaryUuid(),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 100 }).notNull(),
    code: varchar("code", { length: 20 }).notNull(),
    credits: integer("credits").notNull(),
    subjectType: subjectTypeEnum("subject_type").default("THEORY").notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("subjects_code_idx").on(table.code),
    index("subjects_name_idx").on(table.name),
    index("subjects_department_id_idx").on(table.departmentId),
  ]
);
