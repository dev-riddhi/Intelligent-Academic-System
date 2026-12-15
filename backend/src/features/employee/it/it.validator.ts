import { z } from "zod";
export const createTicketSchema = z.object({ title: z.string().min(5), priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]), category: z.string().min(2), reportedBy: z.string().optional() });
export const updateTicketSchema = z.object({ status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(), priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional() });
