import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireEmployeePermission } from "../../../middleware/employee.middleware";
import { ItController } from "./it.controller";
import { createTicketSchema, updateTicketSchema } from "./it.validator";

export const itRoutes = new Hono<AppEnv>();

// GET /employee/it/infrastructure
itRoutes.get(
  "/infrastructure",
  requireEmployeePermission("it:read"),
  ItController.getInfrastructure
);

// GET /employee/it/security
itRoutes.get(
  "/security",
  requireEmployeePermission("it:read"),
  ItController.getSecurity
);

// GET /employee/it/tickets
itRoutes.get(
  "/tickets",
  requireEmployeePermission("it:read"),
  ItController.getTickets
);

// POST /employee/it/tickets
itRoutes.post(
  "/tickets",
  requireEmployeePermission("it:write"),
  zValidator("json", createTicketSchema),
  ItController.createTicket
);

// PATCH /employee/it/tickets/:id
itRoutes.patch(
  "/tickets/:id",
  requireEmployeePermission("it:write"),
  zValidator("json", updateTicketSchema),
  ItController.updateTicket
);
