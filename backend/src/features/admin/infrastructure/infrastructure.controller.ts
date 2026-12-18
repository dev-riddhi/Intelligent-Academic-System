import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminInfrastructureModel } from "./infrastructure.model";

export class AdminInfrastructureController {
  static async getInfrastructure(c: Context<AppEnv>) {
    const memoryUsage = process.memoryUsage();
    const telemetry = await AdminInfrastructureModel.getDatabaseTelemetry();
    const services = [
      { name: "Auth Provider & JWT Signer", status: "HEALTHY", latencyMs: 0 },
      { name: "PostgreSQL Database Engine", status: telemetry.status === "CONNECTED" ? "HEALTHY" : "DEGRADED", latencyMs: telemetry.dbLatency },
    ];
    return c.json({ success: true, data: { uptimeSeconds: Math.floor(process.uptime()), nodeVersion: process.version, platform: process.platform, memory: { rssMb: (memoryUsage.rss / 1024 / 1024).toFixed(2), heapUsedMb: (memoryUsage.heapUsed / 1024 / 1024).toFixed(2), heapTotalMb: (memoryUsage.heapTotal / 1024 / 1024).toFixed(2) }, database: { ...telemetry, poolIdle: Math.max(0, 10 - telemetry.poolActive), maxConnections: 10, averageQueryLatencyMs: telemetry.dbLatency }, services } });
  }
}
