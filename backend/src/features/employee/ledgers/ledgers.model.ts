import { eq, desc, and, sum } from "drizzle-orm";
import { db } from "../../../db/index";
import { feePayments } from "../../../db/schema/index";

export class LedgersModel {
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
