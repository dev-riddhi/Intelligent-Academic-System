import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireIT } from "./it.middleware";
import { ItController } from "./it.controller";

export const itRoutes = new Hono<AppEnv>();

// Restrict to IT staff or Admin
itRoutes.use("*", requireIT);

// GET /employee/it/infrastructure
itRoutes.get("/infrastructure", ItController.getInfrastructure);

// GET /employee/it/security
itRoutes.get("/security", ItController.getSecurity);

// GET /employee/it/tickets
itRoutes.get("/tickets", ItController.getTickets);

// POST /employee/it/tickets
const createTicketSchema = z.object({
  title: z.string().min(5),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  category: z.string().min(2),
  reportedBy: z.string().optional(),
});

itRoutes.post(
  "/tickets",
  zValidator("json", createTicketSchema),
  ItController.createTicket
);

// PATCH /employee/it/tickets/:id
const updateTicketSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional(),
});

itRoutes.patch(
  "/tickets/:id",
  zValidator("json", updateTicketSchema),
  ItController.updateTicket
);
