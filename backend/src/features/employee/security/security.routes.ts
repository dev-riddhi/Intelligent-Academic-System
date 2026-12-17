import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { SecurityController } from "./security.controller";
import { query } from "./security.validator";

export const securityRoutes = new Hono<AppEnv>();
securityRoutes.get("/", zValidator("query", query), SecurityController.getSecurity);
