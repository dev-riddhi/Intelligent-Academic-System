import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { FeePaymentModel } from "./fee-payment.model";
import { EmployeeModel } from "./employee.model";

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
      remarks?: string;
    };

    const created = await FeePaymentModel.create({
      studentId: data.studentId,
      transactionId: data.transactionId,
      amount: data.amount.toString(),
      paymentMethod: data.paymentMethod,
      status: "COMPLETED",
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
    const totals = await FeePaymentModel.sumByStatus();
    const completed = totals.COMPLETED;
    const pending = totals.PENDING;
    const refunded = totals.REFUNDED;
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
}
