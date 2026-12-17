import { Hono } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { EmployeeDashboardController } from "./dashboard.controller";


export const employeeDashboardRoutes = new Hono<AppEnv>();

// GET /employee/dashboard
employeeDashboardRoutes.get("/", EmployeeDashboardController.getDashboard);

// GET /employee/dashboard/access
employeeDashboardRoutes.get("/access", EmployeeDashboardController.access);
