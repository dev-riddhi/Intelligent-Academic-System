import { pgTable, varchar, timestamp, numeric, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { paymentMethodEnum, paymentStatusEnum } from "../enums";
import { students } from "./student";

export const feePayments = pgTable(
  "fee_payments",
  {
    id: primaryUuid(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    transactionId: varchar("transaction_id", { length: 100 }).notNull(),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    paymentDate: timestamp("payment_date", { withTimezone: true })
      .defaultNow()
      .notNull(),
    paymentMethod: paymentMethodEnum("payment_method").notNull(),
    status: paymentStatusEnum("status").default("PENDING").notNull(),
    remarks: varchar("remarks", { length: 255 }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("fee_payments_tx_id_idx").on(table.transactionId),
    index("fee_payments_student_status_idx").on(table.studentId, table.status),
    index("fee_payments_date_idx").on(table.paymentDate),
  ]
);
