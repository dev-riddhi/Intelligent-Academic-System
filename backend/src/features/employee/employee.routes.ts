import { Hono } from "hono";
import { AppEnv, requireAuth } from "../../middleware/auth.middleware";
import { requireEmployee } from "../../middleware/employee.middleware";
import { employeeDashboardRoutes } from "./dashboard/dashboard.routes";
import { teacherRoutes } from "./teacher/teacher.routes";
import { itRoutes } from "./it/it.routes";
import { accountsRoutes } from "./accounts/accounts.routes";

export const employeeRouter = new Hono<AppEnv>();

// Restrict all employee domain routes using employee guard (admins also permitted)
employeeRouter.use("*", requireAuth, requireEmployee);

// Feature-grouped sub-routers
employeeRouter.route("/dashboard", employeeDashboardRoutes);
employeeRouter.route("/teacher", teacherRoutes);
employeeRouter.route("/it", itRoutes);
employeeRouter.route("/accounts", accountsRoutes);
