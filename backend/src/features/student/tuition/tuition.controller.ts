import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { FeePaymentModel, StudentModel } from "../../../models/index";
import { computeStudentTuitionSummary } from "./tuition.helper";

export class StudentTuitionController {
  static async getTuition(c: Context<AppEnv>) {
    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const payments = await FeePaymentModel.findByStudentId(student.id);
    const summary = computeStudentTuitionSummary(student.enrollments, payments);

    return c.json({
      success: true,
      data: {
        programName: summary.programName,
        programCode: summary.programCode,
        totalProgramAmount: summary.totalProgramAmount,
        totalPaidAmount: summary.totalPaidAmount,
        remainingProgramAmount: summary.remainingProgramAmount,
        currentSemester: summary.currentSemester,
        currentSemesterStatus: summary.currentSemesterStatus,
        fineRatePerDay: summary.fineRatePerDay,
        totalFine: summary.totalFine,
        upcomingFees: summary.upcomingFees,
      },
    });
  }

  static async getPaymentHistory(c: Context<AppEnv>) {
    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const payments = await FeePaymentModel.findByStudentId(student.id);

    return c.json({
      success: true,
      data: {
        payments: payments.map((p) => ({
          id: p.id,
          transactionId: p.transactionId,
          semester: p.semester ?? null,
          semesterId: p.semesterId ?? null,
          academicYearId: p.academicYearId ?? null,
          amount: Number(Number(p.amount).toFixed(2)),
          paymentDate: p.paymentDate,
          dueDate: p.dueDate ?? null,
          paymentMethod: p.paymentMethod,
          status: p.status,
          remarks: p.remarks ?? null,
        })),
      },
    });
  }

  static async payTuition(c: Context<AppEnv>) {
    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const data = c.req.valid("json" as never) as {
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
      feeId?: string;
      remarks?: string;
    };

    const activeEnrollment =
      student.enrollments?.find((e) => e.status === "ACTIVE") ||
      student.enrollments?.[0] ||
      null;
    const currentSemester =
      activeEnrollment?.semester?.number ??
      activeEnrollment?.class?.semesterRef?.number ??
      activeEnrollment?.class?.semester ??
      null;

    if (data.feeId) {
      const existingFee = await FeePaymentModel.findById(data.feeId);
      if (!existingFee || existingFee.studentId !== student.id) {
        return c.json(
          { success: false, message: "Pending fee record not found" },
          404
        );
      }
      if (existingFee.status !== "PENDING") {
        return c.json(
          { success: false, message: "Fee invoice is already settled" },
          400
        );
      }

      const updated = await FeePaymentModel.update(existingFee.id, {
        amount: data.amount.toString(),
        paymentMethod: data.paymentMethod,
        paymentDate: new Date(),
        status: "COMPLETED",
        remarks: data.remarks ?? existingFee.remarks ?? "Tuition Fee Payment",
      });

      return c.json({ success: true, data: updated }, 200);
    }

    const payment = await FeePaymentModel.create({
      studentId: student.id,
      transactionId: `TXN-${Date.now()}`,
      amount: data.amount.toString(),
      paymentMethod: data.paymentMethod,
      semester: data.semester ?? currentSemester,
      academicYearId:
        data.academicYearId ?? activeEnrollment?.academicYearId ?? null,
      semesterId:
        data.semesterId ??
        activeEnrollment?.semesterId ??
        activeEnrollment?.class?.semesterId ??
        null,
      status: "COMPLETED",
      remarks: data.remarks || "Online Tuition Fee Payment",
    });

    return c.json({ success: true, data: payment }, 201);
  }
}
