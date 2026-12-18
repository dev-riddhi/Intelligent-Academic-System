import { eq, desc, and, asc } from "drizzle-orm";
import { db } from "../../../db/index";
import { feePayments, studentFees } from "../../../db/schema/index";

export type FeePayment = typeof feePayments.$inferSelect;
export type NewFeePayment = typeof feePayments.$inferInsert;

export class AdminFeesModel {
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

  static async listStudentFees(filters?: { studentId?: string; batchId?: string }) {
    const conditions = [];
    if (filters?.studentId) conditions.push(eq(studentFees.studentId, filters.studentId));
    if (filters?.batchId) conditions.push(eq(studentFees.batchId, filters.batchId));

    return db.query.studentFees.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [asc(studentFees.semesterNumber)],
      with: {
        student: { with: { user: { columns: { firstName: true, lastName: true, email: true } } } },
        batch: true,
        semester: true,
      },
    });
  }

}
