import { pgTable, integer, numeric, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { paymentStatusEnum } from "../enums";
import { students } from "./student";
import { batches } from "./batch";
import { semesters } from "./semester";

export const studentFees = pgTable(
  "student_fees",
  {
    id: primaryUuid(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => batches.id, { onDelete: "cascade" }),
    semesterId: uuid("semester_id")
      .notNull()
      .references(() => semesters.id, { onDelete: "cascade" }),
    semesterNumber: integer("semester_number").notNull(),
    semesterFee: numeric("semester_fee", { precision: 12, scale: 2 }).default("0").notNull(),
    totalFee: numeric("total_fee", { precision: 12, scale: 2 }).default("0").notNull(),
    paidAmount: numeric("paid_amount", { precision: 12, scale: 2 }).default("0").notNull(),
    status: paymentStatusEnum("status").default("PENDING").notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("student_fees_student_semester_idx").on(table.studentId, table.semesterId),
    index("student_fees_student_id_idx").on(table.studentId),
    index("student_fees_batch_id_idx").on(table.batchId),
  ]
);
