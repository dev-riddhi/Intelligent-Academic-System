import { count, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { db } from "../../../db";
import { userRefreshTokens, users } from "../../../db/schema";
export class InfrastructureModel {
  static async getDatabaseTelemetry() {
    const start = performance.now();
    try { const rows = await db.execute(sql`SELECT count(*)::int AS active_connections FROM pg_stat_activity WHERE datname = current_database()`); const active = Number((rows[0] as { active_connections?: number | string })?.active_connections ?? 1); return { status: "CONNECTED", poolActive: active, dbLatency: Number((performance.now() - start).toFixed(2)) }; }
    catch { return { status: "DEGRADED", poolActive: 0, dbLatency: Number((performance.now() - start).toFixed(2)) }; }
  }
}
