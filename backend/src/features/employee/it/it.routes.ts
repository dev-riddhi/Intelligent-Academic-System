import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireIT } from "./it.middleware";
import { ItController } from "./it.controller";
import { createTicketSchema, updateTicketSchema } from "./it.validator";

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
itRoutes.post(
  "/tickets",
  zValidator("json", createTicketSchema),
  ItController.createTicket
);

// PATCH /employee/it/tickets/:id
itRoutes.patch(
  "/tickets/:id",
  zValidator("json", updateTicketSchema),
  ItController.updateTicket
);
