import { Hono } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { EmployeeDashboardController } from "./dashboard.controller";
import { getEmployeeAccess } from "../employee-access.helper";

export const employeeDashboardRoutes = new Hono<AppEnv>();

// GET /employee/dashboard
employeeDashboardRoutes.get("/", EmployeeDashboardController.getDashboard);

// GET /employee/dashboard/access
employeeDashboardRoutes.get("/access", async (c) => {
  const user = c.get("user");
  const access = await getEmployeeAccess(user || {});
  return c.json({ success: true, data: access });
});
