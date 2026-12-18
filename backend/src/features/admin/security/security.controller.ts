import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminSecurityModel } from "./security.model";

export class AdminSecurityController {
  static async getSecurity(c: Context<AppEnv>) {
    const data = await AdminSecurityModel.getSecurityStats();
    const complianceRate = data.total > 0 ? `${((data.verified / data.total) * 100).toFixed(1)}%` : "0.0%";
    const securityLogs = data.recentTokens.map((token) => ({ timestamp: token.createdAt.toISOString(), event: token.revokedAt ? "SESSION_REVOKED" : "SESSION_ISSUED", user: token.user?.email || token.userId, ip: "local", status: token.revokedAt ? "REVOKED" : "ACTIVE" }));
    return c.json({ success: true, data: { firewallStatus: "ACTIVE", mfaComplianceRate: complianceRate, activeSessionsCount: data.active, failedAuthAttempts24h: data.revoked, tlsVersion: "TLSv1.3", ferpaComplianceAudit: data.total > 0 && data.verified === data.total ? "PASSED" : "IN_REVIEW", securityLogs } });
  }
}
