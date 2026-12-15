import { sql } from "drizzle-orm";
import { pgTable, varchar, numeric, date, uuid, uniqueIndex, index, check } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps, softDelete } from "../common";
import { invoiceStatusEnum } from "../enums";
import { students } from "./student";
import { academicYears } from "./academic-year";
import { semesters } from "./semester";
import { employees } from "./employee";

export const feeInvoices = pgTable(
  "fee_invoices",
  {
    id: primaryUuid(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "restrict" }),
    academicYearId: uuid("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "restrict" }),
    semesterId: uuid("semester_id").references(() => semesters.id, {
      onDelete: "restrict",
    }),
    invoiceNumber: varchar("invoice_number", { length: 64 }).notNull(),
    grossAmount: numeric("gross_amount", { precision: 12, scale: 2 }).notNull(),
    scholarshipWaiver: numeric("scholarship_waiver", {
      precision: 12,
      scale: 2,
    })
      .default("0.00")
      .notNull(),
    netAmount: numeric("net_amount", { precision: 12, scale: 2 }).notNull(),
    dueDate: date("due_date").notNull(),
    status: invoiceStatusEnum("status").default("UNPAID").notNull(),
    issuedBy: uuid("issued_by").references(() => employees.id, {
      onDelete: "set null",
    }),
    remarks: varchar("remarks", { length: 255 }),
    ...timestamps,
    ...softDelete,
  },
  (table) => [
    uniqueIndex("fee_invoices_number_uq_idx").on(table.invoiceNumber),
    index("fee_invoices_student_status_idx").on(table.studentId, table.status),
    index("fee_invoices_due_date_idx").on(table.dueDate),
    check(
      "fee_invoices_amounts_check",
      sql`${table.grossAmount} >= 0 AND ${table.scholarshipWaiver} >= 0 AND ${table.netAmount} >= 0 AND ${table.scholarshipWaiver} <= ${table.grossAmount}`
    ),
  ]
);
