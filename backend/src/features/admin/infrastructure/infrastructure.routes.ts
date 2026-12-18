import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminInfrastructureController } from "./infrastructure.controller";
import { query } from "./infrastructure.validator";

export const adminInfrastructureRoutes = new Hono<AppEnv>();
adminInfrastructureRoutes.get("/", zValidator("query", query), AdminInfrastructureController.getInfrastructure);
