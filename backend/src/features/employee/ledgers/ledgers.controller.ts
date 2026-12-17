import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { LedgersModel } from "./ledgers.model";

export class LedgersController {
  static async getLedgers(c: Context<AppEnv>) {
    const totals = await LedgersModel.sumByStatus();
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
