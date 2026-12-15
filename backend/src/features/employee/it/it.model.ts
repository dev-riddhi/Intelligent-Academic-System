import { count, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { db } from "../../../db";
import { userRefreshTokens, users } from "../../../db/schema";
import { AppError } from "../../../middleware/error.middleware";

export interface ITTicketRecord { id: string; title: string; priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"; status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED"; category: string; reportedBy: string; createdAt: string }
const tickets: ITTicketRecord[] = [];

export class ItModel {
  static async getDatabaseTelemetry() {
    const start = performance.now();
    try { const rows = await db.execute(sql`SELECT count(*)::int AS active_connections FROM pg_stat_activity WHERE datname = current_database()`); const active = Number((rows[0] as { active_connections?: number | string })?.active_connections ?? 1); return { status: "CONNECTED", poolActive: active, dbLatency: Number((performance.now() - start).toFixed(2)) }; }
    catch { return { status: "DEGRADED", poolActive: 0, dbLatency: Number((performance.now() - start).toFixed(2)) }; }
  }
  static async getSecurityStats() {
    const [active, revoked, total, verified, recentTokens] = await Promise.all([
      db.select({ total: count() }).from(userRefreshTokens).where(isNull(userRefreshTokens.revokedAt)),
      db.select({ total: count() }).from(userRefreshTokens).where(isNotNull(userRefreshTokens.revokedAt)),
      db.select({ total: count() }).from(users),
      db.select({ total: count() }).from(users).where(eq(users.isVerified, true)),
      db.query.userRefreshTokens.findMany({ orderBy: [desc(userRefreshTokens.createdAt)], limit: 10, with: { user: true } }),
    ]);
    return { active: active[0]?.total ?? 0, revoked: revoked[0]?.total ?? 0, total: total[0]?.total ?? 0, verified: verified[0]?.total ?? 0, recentTokens };
  }
  static listTickets() { return tickets; }
  static createTicket(input: Omit<ITTicketRecord, "id" | "status" | "createdAt">) { const row: ITTicketRecord = { ...input, id: `TICK-${Date.now()}-${Math.floor(Math.random() * 1000)}`, status: "OPEN", createdAt: new Date().toISOString() }; tickets.unshift(row); return row; }
  static updateTicket(id: string, updates: Partial<Pick<ITTicketRecord, "status" | "priority">>) { const row = tickets.find((ticket) => ticket.id === id); if (!row) throw new AppError(404, "Ticket not found"); Object.assign(row, updates); return row; }
}
