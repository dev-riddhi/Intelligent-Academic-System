import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { PayrollModel } from "./payroll.model";

export class PayrollController {
  static async getPayroll(c: Context<AppEnv>) {
    const activeEmployees = await PayrollModel.countAll();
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
}
