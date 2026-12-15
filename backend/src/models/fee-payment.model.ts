import { eq, desc, and, isNull } from "drizzle-orm";
import { db } from "../db/index";
import { feePayments } from "../db/schema/index";

export type FeePayment = typeof feePayments.$inferSelect;
export type NewFeePayment = typeof feePayments.$inferInsert;

export class FeePaymentModel {
  static async findById(id: string) {
    return db.query.feePayments.findFirst({
      where: and(eq(feePayments.id, id), isNull(feePayments.deletedAt)),
      with: {
        student: true,
      },
    });
  }

  static async findByTransactionId(txId: string) {
    return db.query.feePayments.findFirst({
      where: and(
        eq(feePayments.transactionId, txId),
        isNull(feePayments.deletedAt)
      ),
      with: {
        student: true,
      },
    });
  }

  static async findByStudentId(studentId: string) {
    return db.query.feePayments.findMany({
      where: and(
        eq(feePayments.studentId, studentId),
        isNull(feePayments.deletedAt)
      ),
      orderBy: [desc(feePayments.paymentDate)],
    });
  }

  static async findMany(options?: {
    status?: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
    limit?: number;
    offset?: number;
  }) {
    const conditions = [isNull(feePayments.deletedAt)];
    if (options?.status) conditions.push(eq(feePayments.status, options.status));

    return db.query.feePayments.findMany({
      where: and(...conditions),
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
      .where(and(eq(feePayments.id, id), isNull(feePayments.deletedAt)))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .update(feePayments)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(feePayments.id, id), isNull(feePayments.deletedAt)))
      .returning({ id: feePayments.id });
    return deleted;
  }
}
