import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { PayrollModel } from "./payroll.model";
import type { UpdateSalaryInput } from "./payroll.validator";

export class PayrollController {
  static async getPayroll(c: Context<AppEnv>) {
    const { count: activeEmployees, totalGross } = await PayrollModel.summary();
    const now = new Date();
    const payPeriod = now.toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    });
    const disbursementDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0];

    const formattedGross = `₹${totalGross.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

    return c.json({
      success: true,
      data:
        activeEmployees > 0
          ? [
              {
                payPeriod,
                disbursementDate,
                totalGrossDisbursed: formattedGross,
                beneficiariesCount: activeEmployees,
                status: "SCHEDULED",
              },
            ]
          : [],
    });
  }

  static async listSalaries(c: Context<AppEnv>) {
    const data = await PayrollModel.listSalaries();
    return c.json({ success: true, data });
  }

  static async updateSalary(
    c: Context<AppEnv>,
    employeeId: string,
    body: UpdateSalaryInput
  ) {
    const value = body.extraSalary ?? body.baseSalary ?? 0;
    const data = await PayrollModel.updateSalary(employeeId, value);
    return c.json({ success: true, data });
  }
}
