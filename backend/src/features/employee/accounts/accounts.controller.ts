import { Context } from "hono";
import { eq, sum, and, isNull, desc } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { FeePaymentModel, EmployeeModel } from "../../../models/index";
import { db } from "../../../db/index";
import { feeInvoices, feePayments } from "../../../db/schema/index";

export class AccountsController {
  static async getFees(c: Context<AppEnv>) {
    const payments = await FeePaymentModel.findMany({ limit: 50 });

    return c.json({
      success: true,
      data: payments,
    });
  }

  static async recordFee(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      studentId: string;
      transactionId: string;
      amount: number;
      paymentMethod:
        | "CASH"
        | "CREDIT_CARD"
        | "DEBIT_CARD"
        | "BANK_TRANSFER"
        | "UPI"
        | "ONLINE";
      semester?: number;
      academicYearId?: string;
      semesterId?: string;
      dueDate?: string;
      status?: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
      remarks?: string;
    };

    const created = await FeePaymentModel.create({
      studentId: data.studentId,
      transactionId: data.transactionId,
      amount: data.amount.toString(),
      paymentMethod: data.paymentMethod,
      semester: data.semester ?? null,
      academicYearId: data.academicYearId ?? null,
      semesterId: data.semesterId ?? null,
      dueDate: data.dueDate ?? null,
      status: data.status ?? "COMPLETED",
      remarks: data.remarks,
    });

    return c.json({ success: true, data: created }, 201);
  }

  static async getPayroll(c: Context<AppEnv>) {
    const activeEmployees = await EmployeeModel.countAll();
    const now = new Date();
    const payPeriod = now.toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    });
    const disbursementDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0];

    return c.json({
      success: true,
      data:
        activeEmployees > 0
          ? [
              {
                payPeriod,
                disbursementDate,
                totalGrossDisbursed: "$0.00",
                beneficiariesCount: activeEmployees,
                status: "SCHEDULED",
              },
            ]
          : [],
    });
  }

  static async getLedgers(c: Context<AppEnv>) {
    const [completedRes, pendingRes, refundedRes] = await Promise.all([
      db
        .select({ total: sum(feePayments.amount) })
        .from(feePayments)
        .where(
          and(
            eq(feePayments.status, "COMPLETED"),
            isNull(feePayments.deletedAt)
          )
        ),
      db
        .select({ total: sum(feePayments.amount) })
        .from(feePayments)
        .where(
          and(eq(feePayments.status, "PENDING"), isNull(feePayments.deletedAt))
        ),
      db
        .select({ total: sum(feePayments.amount) })
        .from(feePayments)
        .where(
          and(
            eq(feePayments.status, "REFUNDED"),
            isNull(feePayments.deletedAt)
          )
        ),
    ]);

    const completed = completedRes[0]?.total ? Number(completedRes[0].total) : 0;
    const pending = pendingRes[0]?.total ? Number(pendingRes[0].total) : 0;
    const refunded = refundedRes[0]?.total ? Number(refundedRes[0].total) : 0;
    const netRevenue = completed - refunded;

    const fmt = (n: number) =>
      `$${n.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

    return c.json({
      success: true,
      data: [
        {
          code: "GL-4001",
          name: "Tuition & Academic Fee Revenue YTD",
          balance: fmt(completed),
          category: "REVENUE",
        },
        {
          code: "GL-1200",
          name: "Pending Student Receivables",
          balance: fmt(pending),
          category: "ASSET",
        },
        {
          code: "GL-4090",
          name: "Tuition Refunds & Adjustments",
          balance: fmt(refunded),
          category: "CONTRA_REVENUE",
        },
        {
          code: "GL-3000",
          name: "Net Institutional Fee Balance",
          balance: fmt(netRevenue),
          category: "EQUITY",
        },
      ],
    });
  }

  static async getInvoices(c: Context<AppEnv>) {
    const invoices = await db.query.feeInvoices.findMany({
      where: isNull(feeInvoices.deletedAt),
      orderBy: [desc(feeInvoices.createdAt)],
      limit: 50,
      with: { student: true },
    });
    return c.json({ success: true, data: invoices });
  }

  static async createInvoice(c: Context<AppEnv>) {
    const user = c.get("user");
    const data = c.req.valid("json" as never) as {
      studentId: string;
      academicYearId: string;
      semesterId?: string;
      invoiceNumber: string;
      grossAmount: number;
      scholarshipWaiver: number;
      dueDate: string;
      remarks?: string;
    };

    if (data.scholarshipWaiver > data.grossAmount) {
      throw new AppError(400, "Scholarship waiver cannot exceed gross amount");
    }

    const netAmount = Math.max(0, data.grossAmount - data.scholarshipWaiver);
    const status = netAmount === 0 ? "WAIVED" : "UNPAID";

    const [created] = await db
      .insert(feeInvoices)
      .values({
        studentId: data.studentId,
        academicYearId: data.academicYearId,
        semesterId: data.semesterId ?? null,
        invoiceNumber: data.invoiceNumber,
        grossAmount: data.grossAmount.toFixed(2),
        scholarshipWaiver: data.scholarshipWaiver.toFixed(2),
        netAmount: netAmount.toFixed(2),
        dueDate: data.dueDate,
        status,
        issuedBy: user.id,
        remarks: data.remarks ?? null,
      })
      .returning();

    return c.json({ success: true, data: created }, 201);
  }

  static async updateInvoice(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never) as {
      scholarshipWaiver?: number;
      status?: "UNPAID" | "PARTIALLY_PAID" | "PAID" | "WAIVED" | "CANCELLED";
      remarks?: string;
    };

    const existing = await db.query.feeInvoices.findFirst({
      where: and(eq(feeInvoices.id, id), isNull(feeInvoices.deletedAt)),
    });
    if (!existing) throw new AppError(404, "Fee invoice not found");

    const gross = Number(existing.grossAmount);
    const waiver =
      data.scholarshipWaiver !== undefined
        ? data.scholarshipWaiver
        : Number(existing.scholarshipWaiver);

    if (waiver > gross) {
      throw new AppError(400, "Scholarship waiver cannot exceed gross amount");
    }

    const net = Math.max(0, gross - waiver);
    const [updated] = await db
      .update(feeInvoices)
      .set({
        scholarshipWaiver: waiver.toFixed(2),
        netAmount: net.toFixed(2),
        ...(data.status ? { status: data.status } : {}),
        ...(data.remarks !== undefined ? { remarks: data.remarks } : {}),
        updatedAt: new Date(),
      })
      .where(eq(feeInvoices.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }
}
