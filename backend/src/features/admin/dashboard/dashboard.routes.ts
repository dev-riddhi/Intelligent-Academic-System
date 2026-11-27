import { Hono } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminDashboardController } from "./dashboard.controller";

export const adminDashboardRoutes = new Hono<AppEnv>();

// GET /admin/dashboard/stats
adminDashboardRoutes.get("/stats", AdminDashboardController.getStats);

// GET /admin/dashboard/metrics
adminDashboardRoutes.get("/metrics", AdminDashboardController.getMetrics);
