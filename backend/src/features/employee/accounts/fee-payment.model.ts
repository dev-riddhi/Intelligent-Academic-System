import { eq, desc, and, sum } from "drizzle-orm";
import { db } from "../../../db/index";
import { feePayments } from "../../../db/schema/index";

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

  static async sumByStatus() {
    const rows = await Promise.all(
      (["COMPLETED", "PENDING", "REFUNDED"] as const).map(async (status) => {
        const [result] = await db
          .select({ total: sum(feePayments.amount) })
          .from(feePayments)
          .where(eq(feePayments.status, status));
        return [status, result?.total ? Number(result.total) : 0] as const;
      }),
    );
    return Object.fromEntries(rows) as Record<"COMPLETED" | "PENDING" | "REFUNDED", number>;
  }
}

