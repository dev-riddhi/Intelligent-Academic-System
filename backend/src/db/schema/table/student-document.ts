import { pgTable, varchar, timestamp, uuid, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { students } from "./student";

export const studentDocuments = pgTable(
  "student_documents",
  {
    id: primaryUuid(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    documentName: varchar("document_name", { length: 150 }).notNull(),
    documentType: varchar("document_type", { length: 50 }).notNull(),
    filePath: varchar("file_path", { length: 512 }).notNull(),
    uploadedAt: timestamp("uploaded_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    ...timestamps,
  },
  (table) => [
    index("student_documents_student_id_idx").on(table.studentId),
  ]
);
