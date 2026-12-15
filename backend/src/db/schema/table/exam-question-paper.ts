import { sql } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  integer,
  timestamp,
  uuid,
  uniqueIndex,
  index,
  check,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { questionPaperStatusEnum } from "../enums";
import { exams } from "./exam";
import { subjects } from "./subject";
import { employees } from "./employee";

export const examQuestionPapers = pgTable(
  "exam_question_papers",
  {
    id: primaryUuid(),
    examId: uuid("exam_id")
      .notNull()
      .references(() => exams.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
    submittedBy: uuid("submitted_by")
      .notNull()
      .references(() => employees.id, { onDelete: "restrict" }),
    version: integer("version").default(1).notNull(),
    filePath: varchar("file_path", { length: 512 }).notNull(),
    contentHash: varchar("content_hash", { length: 128 }),
    status: questionPaperStatusEnum("status").default("DRAFT").notNull(),
    moderatedBy: uuid("moderated_by").references(() => employees.id, {
      onDelete: "set null",
    }),
    moderatedAt: timestamp("moderated_at", { withTimezone: true }),
    moderationRemarks: text("moderation_remarks"),
    coeApprovedBy: uuid("coe_approved_by").references(() => employees.id, {
      onDelete: "set null",
    }),
    coeApprovedAt: timestamp("coe_approved_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("exam_question_papers_exam_version_uq_idx").on(
      table.examId,
      table.version
    ),
    index("exam_question_papers_exam_id_idx").on(table.examId),
    index("exam_question_papers_status_idx").on(table.status),
    check("exam_question_papers_version_positive_check", sql`${table.version} > 0`),
  ]
);
