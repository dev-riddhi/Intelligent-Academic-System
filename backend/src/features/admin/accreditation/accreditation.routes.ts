import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminAccreditationController } from "./accreditation.controller";
import { accreditationQuery } from "./accreditation.validator";

export const adminAccreditationRoutes = new Hono<AppEnv>();

adminAccreditationRoutes.get("/", zValidator("query", accreditationQuery), AdminAccreditationController.getAccreditation);
