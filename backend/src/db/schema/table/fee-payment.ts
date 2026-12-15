import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, numeric, integer, date, uuid, uniqueIndex, index, check } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps, softDelete } from "../common";
import { paymentMethodEnum, paymentStatusEnum } from "../enums";
import { students } from "./student";
import { academicYears } from "./academic-year";
import { semesters } from "./semester";
import { feeInvoices } from "./fee-invoice";

export const feePayments = pgTable(
  "fee_payments",
  {
    id: primaryUuid(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "restrict" }),
    invoiceId: uuid("invoice_id").references(() => feeInvoices.id, {
      onDelete: "set null",
    }),
    academicYearId: uuid("academic_year_id").references(
      () => academicYears.id,
      { onDelete: "restrict" }
    ),
    semesterId: uuid("semester_id").references(() => semesters.id, {
      onDelete: "restrict",
    }),
    transactionId: varchar("transaction_id", { length: 100 }).notNull(),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    semester: integer("semester"),
    dueDate: date("due_date"),
    paymentDate: timestamp("payment_date", { withTimezone: true })
      .defaultNow()
      .notNull(),
    paymentMethod: paymentMethodEnum("payment_method").notNull(),
    status: paymentStatusEnum("status").default("PENDING").notNull(),
    remarks: varchar("remarks", { length: 255 }),
    ...timestamps,
    ...softDelete,
  },
  (table) => [
    uniqueIndex("fee_payments_tx_id_idx").on(table.transactionId),
    index("fee_payments_student_status_idx").on(table.studentId, table.status),
    index("fee_payments_date_idx").on(table.paymentDate),
    index("fee_payments_due_date_idx").on(table.dueDate),
    check("fee_payments_amount_positive_check", sql`${table.amount} > 0`),
  ]
);
