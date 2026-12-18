import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminFeesModel } from "./fees.model";

export class AdminFeesController {
  static async getFees(c: Context<AppEnv>) {
    const payments = await AdminFeesModel.findMany({ limit: 50 });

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

    const created = await AdminFeesModel.create({
      studentId: data.studentId,
      transactionId: data.transactionId,
      amount: data.amount.toString(),
      paymentMethod: data.paymentMethod,
      status: "COMPLETED",
      remarks: data.remarks,
    });

    return c.json({ success: true, data: created }, 201);
  }

  static async getStudentFees(c: Context<AppEnv>) {
    const studentId = c.req.query("studentId");
    const batchId = c.req.query("batchId");
    const data = await AdminFeesModel.listStudentFees({ studentId, batchId });
    return c.json({ success: true, data });
  }
}
