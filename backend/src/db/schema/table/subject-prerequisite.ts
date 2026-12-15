import { sql } from "drizzle-orm";
import { pgTable, uuid, primaryKey, check } from "drizzle-orm/pg-core";
import { subjects } from "./subject";

export const subjectPrerequisites = pgTable(
  "subject_prerequisites",
  {
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    prerequisiteId: uuid("prerequisite_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.subjectId, table.prerequisiteId] }),
    check(
      "subject_prerequisites_no_self_ref_check",
      sql`${table.subjectId} <> ${table.prerequisiteId}`
    ),
  ]
);
