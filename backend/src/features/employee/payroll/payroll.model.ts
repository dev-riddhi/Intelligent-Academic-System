import { db } from "../../../db";
import { count } from "drizzle-orm";
import { employees } from "../../../db/schema";
export class PayrollModel {
  static async countAll() {
    const [row] = await db.select({ total: count() }).from(employees);
    return row.total;
  }
}
