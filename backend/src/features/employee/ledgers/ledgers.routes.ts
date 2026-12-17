import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { LedgersController } from "./ledgers.controller";
import { query } from "./ledgers.validator";

export const ledgersRoutes = new Hono<AppEnv>();
ledgersRoutes.get("/", zValidator("query", query), LedgersController.getLedgers);
