import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { StudentModel } from "./student.model";
import { FeePaymentModel } from "./fee-payment.model";

export class StudentTuitionController {
  static async getTuition(c: Context<AppEnv>) {
    const user = c.get("user");
    const student =
      (await StudentModel.findByUserId(user.id)) ||
      (await StudentModel.findById(user.id));

    const payments = student
      ? await FeePaymentModel.findByStudentId(student.id)
      : [];

    const semesterFees = student
      ? await FeePaymentModel.findStudentFeesByStudentId(student.id)
      : [];

    const paidSum = payments
      .filter((p) => p.status === "COMPLETED")
      .reduce((acc, p) => acc + Number(p.amount), 0);

    const pendingSum = payments
      .filter((p) => p.status === "PENDING")
      .reduce((acc, p) => acc + Number(p.amount), 0);

    const totalProgramFee = semesterFees.length > 0
      ? Number(semesterFees[0].totalFee || 0)
      : paidSum + pendingSum;
    const perSemesterFee = semesterFees.length > 0
      ? Number(semesterFees[0].semesterFee || 0)
      : paidSum + pendingSum;
    const outstandingBalance = semesterFees.length > 0
      ? Math.max(0, totalProgramFee - paidSum)
      : pendingSum;

    const fmt = (n: number) =>
      `₹${n.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

    return c.json({
      success: true,
      data: {
        accountSummary: {
          totalTuitionPerTerm: fmt(perSemesterFee),
          totalProgramFee: fmt(totalProgramFee),
          scholarshipGrant: "₹0.00",
          netDueThisTerm: fmt(perSemesterFee),
          amountPaid: fmt(paidSum),
          outstandingBalance: fmt(outstandingBalance),
          paymentStatus:
            semesterFees.length === 0 && payments.length === 0
              ? "NO_RECORDS"
              : outstandingBalance === 0
              ? "PAID_IN_FULL"
              : "BALANCE_DUE",
          nextBillingCycle: null,
        },
        semesterFees,
        paymentHistory: payments,
      },
    });
  }

  static async payTuition(c: Context<AppEnv>) {
    const user = c.get("user");
    const student =
      (await StudentModel.findByUserId(user.id)) ||
      (await StudentModel.findById(user.id));

    if (!student) {
      throw new AppError(404, "Student profile not found for current user");
    }

    const data = c.req.valid("json" as never) as {
      amount: number;
      paymentMethod:
        | "CREDIT_CARD"
        | "DEBIT_CARD"
        | "UPI"
        | "ONLINE"
        | "BANK_TRANSFER";
      remarks?: string;
    };

    const payment = await FeePaymentModel.create({
      studentId: student.id,
      transactionId: `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      amount: data.amount.toString(),
      paymentMethod: data.paymentMethod,
      status: "COMPLETED",
      remarks: data.remarks || "Student Self-Service Portal Payment",
    });

    await FeePaymentModel.allocatePaymentToStudentFees(student.id, data.amount);

    return c.json({ success: true, data: payment }, 201);
  }
}
