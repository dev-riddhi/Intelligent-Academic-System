import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminSecurityController } from "./security.controller";
import { query } from "./security.validator";

export const adminSecurityRoutes = new Hono<AppEnv>();
adminSecurityRoutes.get("/", zValidator("query", query), AdminSecurityController.getSecurity);
