import { eq, desc, and, asc } from "drizzle-orm";
import { db } from "../../../db/index";
import { feePayments, studentFees } from "../../../db/schema/index";

export type FeePayment = typeof feePayments.$inferSelect;
export type NewFeePayment = typeof feePayments.$inferInsert;

export class FeePaymentModel {
  static async findById(id: string) {
    return db.query.feePayments.findFirst({
      where: eq(feePayments.id, id),
      with: {
        student: true,
      },
    });
  }

  static async findByTransactionId(txId: string) {
    return db.query.feePayments.findFirst({
      where: eq(feePayments.transactionId, txId),
      with: {
        student: true,
      },
    });
  }

  static async findByStudentId(studentId: string) {
    return db.query.feePayments.findMany({
      where: eq(feePayments.studentId, studentId),
      orderBy: [desc(feePayments.paymentDate)],
    });
  }

  static async findStudentFeesByStudentId(studentId: string) {
    return db.query.studentFees.findMany({
      where: eq(studentFees.studentId, studentId),
      orderBy: [asc(studentFees.semesterNumber)],
      with: {
        batch: true,
        semester: true,
      },
    });
  }

  static async allocatePaymentToStudentFees(studentId: string, amount: number) {
    const rows = await db.query.studentFees.findMany({
      where: eq(studentFees.studentId, studentId),
      orderBy: [asc(studentFees.semesterNumber)],
    });
    let remaining = amount;
    for (const row of rows) {
      if (remaining <= 0) break;
      const semFee = Number(row.semesterFee || 0);
      const paid = Number(row.paidAmount || 0);
      const due = Math.max(0, semFee - paid);
      if (due <= 0) continue;
      const applied = Math.min(remaining, due);
      const nextPaid = paid + applied;
      remaining -= applied;
      await db
        .update(studentFees)
        .set({
          paidAmount: nextPaid.toFixed(2),
          status: nextPaid >= semFee ? "COMPLETED" : "PENDING",
          updatedAt: new Date(),
        })
        .where(eq(studentFees.id, row.id));
    }
  }

  static async findMany(options?: {
    status?: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
    limit?: number;
    offset?: number;
  }) {
    const conditions = [];
    if (options?.status) conditions.push(eq(feePayments.status, options.status));

    return db.query.feePayments.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [desc(feePayments.paymentDate)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        student: true,
      },
    });
  }

  static async create(data: NewFeePayment) {
    const [created] = await db.insert(feePayments).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewFeePayment>) {
    const [updated] = await db
      .update(feePayments)
      .set(data)
      .where(eq(feePayments.id, id))
      .returning();
    return updated;
  }
}

