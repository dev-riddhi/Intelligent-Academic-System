import { pgTable, uuid, primaryKey } from "drizzle-orm/pg-core";
import { curriculums } from "./curriculum";
import { subjects } from "./subject";
import { semesters } from "./semester";

export const curriculumSubjects = pgTable(
  "curriculum_subjects",
  {
    curriculumId: uuid("curriculum_id")
      .notNull()
      .references(() => curriculums.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    semesterId: uuid("semester_id")
      .notNull()
      .references(() => semesters.id, { onDelete: "restrict" }),
  },
  (table) => [
    primaryKey({
      columns: [table.curriculumId, table.subjectId, table.semesterId],
    }),
  ]
);
