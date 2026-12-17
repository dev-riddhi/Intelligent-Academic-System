import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { TicketsController } from "./tickets.controller";
import { createTicketSchema, updateTicketSchema, ticketParams } from "./tickets.validator";

export const ticketsRoutes = new Hono<AppEnv>();
ticketsRoutes.get("/", TicketsController.getTickets);
ticketsRoutes.post("/", zValidator("json", createTicketSchema), TicketsController.createTicket);
ticketsRoutes.patch("/:id", zValidator("param", ticketParams), zValidator("json", updateTicketSchema), TicketsController.updateTicket);
