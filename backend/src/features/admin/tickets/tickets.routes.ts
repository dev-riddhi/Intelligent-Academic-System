import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminTicketsController } from "./tickets.controller";
import { createTicketSchema, updateTicketSchema, ticketParams } from "./tickets.validator";

export const adminTicketsRoutes = new Hono<AppEnv>();
adminTicketsRoutes.get("/", AdminTicketsController.getTickets);
adminTicketsRoutes.post("/", zValidator("json", createTicketSchema), AdminTicketsController.createTicket);
adminTicketsRoutes.patch("/:id", zValidator("param", ticketParams), zValidator("json", updateTicketSchema), AdminTicketsController.updateTicket);
