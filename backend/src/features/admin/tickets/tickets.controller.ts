import type { Context } from "hono";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminTicketsModel } from "./tickets.model";

export class AdminTicketsController {
  static async getTickets(c: Context<AppEnv>) { return c.json({ success: true, data: await AdminTicketsModel.listTickets() }); }
  static async createTicket(c: Context<AppEnv>) {
    const user = c.get("user");
    const data = c.req.valid("json" as never) as { title: string; priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"; category: string; reportedBy?: string };
    const ticket = await AdminTicketsModel.createTicket({ title: data.title, priority: data.priority, category: data.category, reportedBy: data.reportedBy || user.userName });
    return c.json({ success: true, data: ticket }, 201);
  }
  static async updateTicket(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as { status?: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED"; priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" };
    return c.json({ success: true, data: await AdminTicketsModel.updateTicket(c.req.param("id")!, data) });
  }
}
