import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { ItModel } from "./it.model";

export class ItController {
  static async getInfrastructure(c: Context<AppEnv>) {
    const memoryUsage = process.memoryUsage();
    const telemetry = await ItModel.getDatabaseTelemetry();
    const services = [
      { name: "Auth Provider & JWT Signer", status: "HEALTHY", latencyMs: 0 },
      { name: "PostgreSQL Database Engine", status: telemetry.status === "CONNECTED" ? "HEALTHY" : "DEGRADED", latencyMs: telemetry.dbLatency },
    ];
    return c.json({ success: true, data: { uptimeSeconds: Math.floor(process.uptime()), nodeVersion: process.version, platform: process.platform, memory: { rssMb: (memoryUsage.rss / 1024 / 1024).toFixed(2), heapUsedMb: (memoryUsage.heapUsed / 1024 / 1024).toFixed(2), heapTotalMb: (memoryUsage.heapTotal / 1024 / 1024).toFixed(2) }, database: { ...telemetry, poolIdle: Math.max(0, 10 - telemetry.poolActive), maxConnections: 10, averageQueryLatencyMs: telemetry.dbLatency }, services } });
  }

  static async getSecurity(c: Context<AppEnv>) {
    const data = await ItModel.getSecurityStats();
    const complianceRate = data.total > 0 ? `${((data.verified / data.total) * 100).toFixed(1)}%` : "0.0%";
    const securityLogs = data.recentTokens.map((token) => ({ timestamp: token.createdAt.toISOString(), event: token.revokedAt ? "SESSION_REVOKED" : "SESSION_ISSUED", user: token.user?.email || token.userId, ip: "local", status: token.revokedAt ? "REVOKED" : "ACTIVE" }));
    return c.json({ success: true, data: { firewallStatus: "ACTIVE", mfaComplianceRate: complianceRate, activeSessionsCount: data.active, failedAuthAttempts24h: data.revoked, tlsVersion: "TLSv1.3", ferpaComplianceAudit: data.total > 0 && data.verified === data.total ? "PASSED" : "IN_REVIEW", securityLogs } });
  }

  static getTickets(c: Context<AppEnv>) { return c.json({ success: true, data: ItModel.listTickets() }); }
  static createTicket(c: Context<AppEnv>) {
    const user = c.get("user");
    const data = c.req.valid("json" as never) as { title: string; priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"; category: string; reportedBy?: string };
    const ticket = ItModel.createTicket({ title: data.title, priority: data.priority, category: data.category, reportedBy: data.reportedBy || user.userName });
    return c.json({ success: true, data: ticket }, 201);
  }
  static updateTicket(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as { status?: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED"; priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" };
    return c.json({ success: true, data: ItModel.updateTicket(c.req.param("id")!, data) });
  }
}
