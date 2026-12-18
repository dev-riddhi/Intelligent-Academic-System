import { z } from "zod";
export const createTicketSchema = z.object({ title: z.string().trim().min(5).max(255), priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]), category: z.string().trim().min(2).max(100), reportedBy: z.string().max(150).optional() });
export const updateTicketSchema = z.object({ status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(), priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional() });
export const ticketParams = z.object({ id: z.string().uuid() });
