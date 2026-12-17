import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { InfrastructureController } from "./infrastructure.controller";
import { query } from "./infrastructure.validator";

export const infrastructureRoutes = new Hono<AppEnv>();
infrastructureRoutes.get("/", zValidator("query", query), InfrastructureController.getInfrastructure);
