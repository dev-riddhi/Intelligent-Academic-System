import { Hono } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentPortalController } from "./portal.controller";

export const studentPortalRoutes = new Hono<AppEnv>();

// GET /student/portal
studentPortalRoutes.get("/", StudentPortalController.getPortal);
